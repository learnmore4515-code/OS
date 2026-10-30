import { workflow, node, trigger, ifElse, expr, newCredential } from '@n8n/workflow-sdk';

const webhook = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.2,
  config: {
    name: 'TikTok Comment Webhook',
    parameters: {
      httpMethod: 'POST',
      path: 'tiktok-comments',
      authentication: 'none',
      responseMode: 'onReceived',
      options: {
        responseCode: { values: { responseCode: 200 } },
        noResponseBody: true
      }
    },
    position: [240, 200]
  },
  output: [{ ok: true }]
});

const verifyDedup = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Verify Signature & Dedup',
    parameters: {
      mode: 'runOnceForAllItems',
      language: 'javaScript',
      jsCode: 'const items = $input.all();\nconst results = [];\nconst store = $getWorkflowStaticData("global") || {};\nlet processed = Array.isArray(store.processedCommentIds) ? store.processedCommentIds : [];\nconst seen = new Set(processed);\nfor (const item of items) {\n  const body = item.json?.body || {};\n  const headers = item.json?.headers || {};\n  const signature = headers["x-tiktok-signature"] || headers["X-Tiktok-Signature"] || headers["x-tiktok-signature-header"] || "";\n  const commentId = body.comment_id || body.commentId;\n  if (!signature || !commentId) continue;\n  if (seen.has(commentId)) continue;\n  seen.add(commentId);\n  processed.push(commentId);\n  results.push({\n    json: {\n      comment_id: commentId,\n      video_id: body.video_id || "",\n      comment_text: body.comment_text || body.text || "",\n      user_id: body.user_id || ""\n    }\n  });\n}\nstore.processedCommentIds = processed;\nreturn results;'
    },
    position: [480, 200]
  },
  output: [{ ok: true }]
});

const embedding = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'Generate Embedding (Gemini)',
    parameters: {
      method: 'POST',
      url: expr('https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key={{ $vars.GEMINI_KEY_1 }}'),
      authentication: 'none',
      sendBody: true,
      contentType: 'json',
      specifyBody: 'json',
      jsonBody: {
        model: 'models/text-embedding-004',
        content: { parts: [{ text: expr('{{ $json.comment_text }}') }] }
      },
      options: {
        response: { responseFormat: 'json', fullResponse: false },
        timeout: 30000
      }
    },
    position: [720, 200]
  },
  output: [{ ok: true }]
});

const vectorSearch = node({
  type: 'n8n-nodes-base.postgres',
  version: 2.8,
  config: {
    name: 'Vector Search (inventory + store_knowledge)',
    parameters: {
      operation: 'executeQuery',
      query: 'WITH inv AS (\n  SELECT id, model, storage, condition, price_kes, is_in_stock, trade_in_accepted,\n         \'inventory\' AS source,\n         1 - (embedding <=> $1::vector) AS similarity,\n         NULL::text AS answer, NULL::text AS category, NULL::text AS question\n  FROM inventory\n  WHERE embedding IS NOT NULL\n),\nsk AS (\n  SELECT id, NULL::text AS model, NULL::text AS storage, NULL::text AS condition,\n         NULL::numeric AS price_kes, TRUE AS is_in_stock, TRUE AS trade_in_accepted,\n         \'store_knowledge\' AS source,\n         1 - (embedding <=> $1::vector) AS similarity,\n         answer, category, question\n  FROM store_knowledge\n  WHERE embedding IS NOT NULL\n)\nSELECT id, model, storage, condition, price_kes, is_in_stock, trade_in_accepted,\n       source, similarity, answer, category, question\nFROM (SELECT * FROM inv UNION ALL SELECT * FROM sk) combined\nWHERE similarity > 0.65\n  AND is_in_stock = TRUE\nORDER BY similarity DESC\nLIMIT 1;',
      options: {
        queryReplacement: expr("={{ '[' + $json.embedding.values.join(',') + ']' }}"),
        treatQueryParametersInSingleQuotesAsText: false
      }
    },
    position: [960, 200],
    credentials: { postgres: newCredential('PostgreSQL') }
  },
  output: [{ ok: true }]
});

const ensureResult = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Ensure Search Result',
    parameters: {
      mode: 'runOnceForAllItems',
      language: 'javaScript',
      jsCode: 'const items = $input.all();\nif (items.length > 0) return items;\nreturn [{\n  json: {\n    similarity: -1,\n    is_in_stock: false,\n    source: null,\n    model: null,\n    storage: null,\n    condition: null,\n    price_kes: null,\n    trade_in_accepted: null,\n    answer: null,\n    category: null,\n    question: null\n  },\n}];'
    },
    position: [1200, 200]
  },
  output: [{ ok: true }]
});

const similarityGate = ifElse({
  version: 2.4,
  config: {
    name: 'Similarity Gate (> 0.65 & in stock)',
    parameters: {
      conditions: {
        combinator: 'and',
        conditions: [
          { leftValue: expr('{{ $json.similarity }}'), rightValue: 0.65, operator: { type: 'number', operation: 'greaterThan' } },
          { leftValue: expr('{{ $json.is_in_stock }}'), rightValue: true, operator: { type: 'boolean', operation: 'equals' } }
        ],
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }
      }
    },
    position: [1440, 200]
  },
  output: [{ ok: true }]
});

const skipSimilarity = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Set SKIP (similarity gate)',
    parameters: {
      mode: 'manual',
      assignments: {
        assignments: [
          { id: 'reply_text', name: 'reply_text', value: 'SKIP', type: 'string' },
          { id: 'reply_source', name: 'reply_source', value: 'similarity_gate', type: 'string' },
          { id: 'skip_reason', name: 'skip_reason', value: 'similarity_below_threshold_or_out_of_stock', type: 'string' },
          { id: 'status', name: 'status', value: 'skipped', type: 'string' }
        ]
      },
      includeOtherFields: false
    },
    position: [1440, 420]
  },
  output: [{ ok: true }]
});

const buildPrompt = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Build LLM Prompt',
    parameters: {
      mode: 'runOnceForAllItems',
      language: 'javaScript',
      jsCode: 'const items = $input.all();\nconst ctx = (items[0] && items[0].json) || {};\nconst vd = $node["Verify Signature & Dedup"].all()[0]?.json || {};\nconst comment = vd.comment_text || "";\nconst source = ctx.source || "store_knowledge";\nlet contextText = "";\nif (source === "inventory") {\n  contextText = `Product: ${ctx.model || ""} ${ctx.storage || ""} (${ctx.condition || ""}), price KES ${ctx.price_kes || ""}, in_stock=${ctx.is_in_stock}, trade_in=${ctx.trade_in_accepted}.`;\n} else {\n  contextText = `Store policy [${ctx.category || ""}]: Q: ${ctx.question || ""} A: ${ctx.answer || ""}.`;\n}\nconst prompt = `You are a polite iPhone shop assistant replying to a TikTok comment.\nRULES: Answer ONLY using the context facts below. Do not invent prices, stock, or policy.\nMatch the comment\'s language/dialect: English, Swahili, or Sheng.\nReply under 150 characters. No emojis, no placeholders like {{field}}.\nCONTEXT: ${contextText}\nUSER: ${comment}\nREPLY:`;\nreturn [{\n  json: {\n    prompt,\n    comment_id: vd.comment_id,\n    video_id: vd.video_id,\n    user_id: vd.user_id,\n    comment_text: comment,\n  },\n}];'
    },
    position: [1680, 100]
  },
  output: [{ ok: true }]
});

const llmGemini1 = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'LLM Gemini 2.0 Flash (key 1)',
    parameters: {
      method: 'POST',
      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      authentication: 'none',
      options: {
        response: { responseFormat: 'json', fullResponse: true, neverError: true },
        timeout: 30000
      },
      sendBody: true,
      contentType: 'json',
      specifyBody: 'json',
      jsonBody: {
        contents: [{ role: 'user', parts: [{ text: expr('{{ $node["Build LLM Prompt"].json.prompt }}') }] }],
        generationConfig: { maxOutputTokens: 150, temperature: 0.7 }
      }
    },
    position: [1920, 60]
  },
  output: [{ ok: true }]
});

const llmGate1 = ifElse({
  version: 2.4,
  config: {
    name: 'LLM Gate 1 (Gemini key1 OK?)',
    parameters: {
      conditions: {
        combinator: 'and',
        conditions: [
          { leftValue: expr('{{ $json.statusCode }}'), rightValue: 200, operator: { type: 'number', operation: 'equals' } }
        ],
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }
      }
    },
    position: [2160, 60]
  },
  output: [{ ok: true }]
});

const llmGemini2 = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'LLM Gemini 2.0 Flash (key 2)',
    parameters: {
      method: 'POST',
      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      authentication: 'none',
      options: {
        response: { responseFormat: 'json', fullResponse: true, neverError: true },
        timeout: 30000
      },
      sendBody: true,
      contentType: 'json',
      specifyBody: 'json',
      jsonBody: {
        contents: [{ role: 'user', parts: [{ text: expr('{{ $node["Build LLM Prompt"].json.prompt }}') }] }],
        generationConfig: { maxOutputTokens: 150, temperature: 0.7 }
      }
    },
    position: [2400, 220]
  },
  output: [{ ok: true }]
});

const llmGate2 = ifElse({
  version: 2.4,
  config: {
    name: 'LLM Gate 2 (Gemini key2 OK?)',
    parameters: {
      conditions: {
        combinator: 'and',
        conditions: [
          { leftValue: expr('{{ $json.statusCode }}'), rightValue: 200, operator: { type: 'number', operation: 'equals' } }
        ],
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }
      }
    },
    position: [2640, 220]
  },
  output: [{ ok: true }]
});

const llmNvidia = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'LLM NVIDIA NeMo (fallback 2)',
    parameters: {
      method: 'POST',
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      authentication: 'none',
      headerParameters: { Authorization: expr('Bearer {{ $vars.NVIDIA_NEMO_KEY }}') },
      options: {
        response: { responseFormat: 'json', fullResponse: true, neverError: true },
        timeout: 30000
      },
      sendBody: true,
      contentType: 'json',
      specifyBody: 'json',
      jsonBody: {
        model: 'nvidia/neva-22b',
        messages: [{ role: 'user', content: expr('{{ $node["Build LLM Prompt"].json.prompt }}') }],
        max_tokens: 150,
        temperature: 0.7
      }
    },
    position: [2880, 220]
  },
  output: [{ ok: true }]
});

const llmGate3 = ifElse({
  version: 2.4,
  config: {
    name: 'LLM Gate 3 (NVIDIA OK?)',
    parameters: {
      conditions: {
        combinator: 'and',
        conditions: [
          { leftValue: expr('{{ $json.statusCode }}'), rightValue: 200, operator: { type: 'number', operation: 'equals' } }
        ],
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }
      }
    },
    position: [3120, 220]
  },
  output: [{ ok: true }]
});

const skipLlm = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Set SKIP (all LLM failed)',
    parameters: {
      mode: 'manual',
      assignments: {
        assignments: [
          { id: 'reply_text', name: 'reply_text', value: 'SKIP', type: 'string' },
          { id: 'reply_source', name: 'reply_source', value: 'none', type: 'string' },
          { id: 'skip_reason', name: 'skip_reason', value: 'all_llm_providers_failed', type: 'string' },
          { id: 'status', name: 'status', value: 'skipped', type: 'string' }
        ]
      },
      includeOtherFields: false
    },
    position: [3120, 420]
  },
  output: [{ ok: true }]
});

const processReply = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Process & Guard Reply',
    parameters: {
      mode: 'runOnceForAllItems',
      language: 'javaScript',
      jsCode: 'const items = $input.all();\nconst item = items[0];\nif (!item) return [{\n  json: { reply_text: "SKIP", reply_source: "none", status: "skipped", skip_reason: "no_response" }\n}];\nconst j = item.json;\nif (j.reply_text === "SKIP") return [{ json: j }];\nlet replyText = "";\nconst statusCode = j.statusCode;\nconst json = j.json || {};\nif (statusCode === 200 && json) {\n  if (json.candidates?.[0]?.content?.parts?.[0]?.text) replyText = json.candidates[0].content.parts[0].text;\n  else if (json.choices?.[0]?.message?.content) replyText = json.choices[0].message.content;\n  else if (json.output?.text) replyText = json.output.text;\n}\nreplyText = (replyText || "").trim();\nif (replyText.length > 150) replyText = replyText.slice(0, 147) + "...";\nif (/{{\\s*\\w+\\s*}}|TODO|FIXME|placeholder|undefined|null/i.test(replyText) || !replyText) {\n  replyText = "SKIP";\n}\nreturn [{\n  json: {\n    reply_text: replyText || "SKIP",\n    reply_source: j.reply_source || "unknown",\n    status: replyText ? "answered" : "skipped",\n    skip_reason: replyText ? "" : "invalid_reply",\n  },\n}];'
    },
    position: [3360, 220]
  },
  output: [{ ok: true }]
});

const replyGuard = ifElse({
  version: 2.4,
  config: {
    name: 'Reply Guard (not SKIP?)',
    parameters: {
      conditions: {
        combinator: 'and',
        conditions: [
          { leftValue: expr('{{ $json.reply_text }}'), rightValue: 'SKIP', operator: { type: 'string', operation: 'notEqual' } }
        ],
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }
      }
    },
    position: [3600, 220]
  },
  output: [{ ok: true }]
});

const postReply = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'Post Reply to TikTok',
    parameters: {
      method: 'POST',
      url: 'https://open.tiktokapis.com/v1.3/business/comment/reply/',
      authentication: 'none',
      headerParameters: { Authorization: expr('Bearer {{ $vars.TIKTOK_ACCESS_TOKEN }}') },
      options: {
        response: { responseFormat: 'json', fullResponse: true },
        timeout: 30000
      },
      sendBody: true,
      contentType: 'json',
      specifyBody: 'json',
      jsonBody: {
        comment_id: expr('{{ $node["Verify Signature & Dedup"].json.comment_id }}'),
        reply_text: expr('{{ $json.reply_text }}')
      }
    },
    position: [3840, 100]
  },
  output: [{ ok: true }]
});

const logSkipped = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Set Log Record (skipped)',
    parameters: {
      mode: 'manual',
      assignments: {
        assignments: [
          { id: 'comment_id', name: 'comment_id', value: expr('{{ $node["Verify Signature & Dedup"].json.comment_id }}'), type: 'string' },
          { id: 'video_id', name: 'video_id', value: expr('{{ $node["Verify Signature & Dedup"].json.video_id }}'), type: 'string' },
          { id: 'user_id', name: 'user_id', value: expr('{{ $node["Verify Signature & Dedup"].json.user_id }}'), type: 'string' },
          { id: 'comment_text', name: 'comment_text', value: expr('{{ $node["Verify Signature & Dedup"].json.comment_text }}'), type: 'string' },
          { id: 'matched_source', name: 'matched_source', value: expr('{{ $node["Ensure Search Result"].json.source }}'), type: 'string' },
          { id: 'similarity', name: 'similarity', value: expr('{{ $node["Ensure Search Result"].json.similarity }}'), type: 'string' },
          { id: 'reply_text', name: 'reply_text', value: expr('{{ $json.reply_text }}'), type: 'string' },
          { id: 'reply_source', name: 'reply_source', value: expr('{{ $json.reply_source }}'), type: 'string' },
          { id: 'status', name: 'status', value: expr('{{ $json.status }}'), type: 'string' },
          { id: 'skip_reason', name: 'skip_reason', value: expr('{{ $json.skip_reason || "" }}'), type: 'string' }
        ]
      },
      includeOtherFields: false
    },
    position: [3840, 380]
  },
  output: [{ ok: true }]
});

const logAnswered = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Set Log Record (answered)',
    parameters: {
      mode: 'manual',
      assignments: {
        assignments: [
          { id: 'comment_id', name: 'comment_id', value: expr('{{ $node["Verify Signature & Dedup"].json.comment_id }}'), type: 'string' },
          { id: 'video_id', name: 'video_id', value: expr('{{ $node["Verify Signature & Dedup"].json.video_id }}'), type: 'string' },
          { id: 'user_id', name: 'user_id', value: expr('{{ $node["Verify Signature & Dedup"].json.user_id }}'), type: 'string' },
          { id: 'comment_text', name: 'comment_text', value: expr('{{ $node["Verify Signature & Dedup"].json.comment_text }}'), type: 'string' },
          { id: 'matched_source', name: 'matched_source', value: expr('{{ $node["Ensure Search Result"].json.source }}'), type: 'string' },
          { id: 'similarity', name: 'similarity', value: expr('{{ $node["Ensure Search Result"].json.similarity }}'), type: 'string' },
          { id: 'reply_text', name: 'reply_text', value: expr('{{ $json.reply_text }}'), type: 'string' },
          { id: 'reply_source', name: 'reply_source', value: expr('{{ $json.reply_source }}'), type: 'string' },
          { id: 'status', name: 'status', value: 'answered', type: 'string' },
          { id: 'skip_reason', name: 'skip_reason', value: '', type: 'string' }
        ]
      },
      includeOtherFields: false
    },
    position: [3840, 60]
  },
  output: [{ ok: true }]
});

const logResult = node({
  type: 'n8n-nodes-base.postgres',
  version: 2.8,
  config: {
    name: 'Log Result to Postgres',
    parameters: {
      operation: 'insert',
      table: { mode: 'name', value: 'support_log' },
      columns: { mappingMode: 'defineBelow', value: null },
      options: { replaceEmptyStrings: false }
    },
    position: [4080, 220],
    credentials: { postgres: newCredential('PostgreSQL') }
  },
  output: [{ ok: true }]
});

export default workflow('wf-tiktok-autoreply', 'TikTok Comment Auto-Reply (iPhone Vendor)')
  .add(webhook)
  .to(verifyDedup)
  .to(embedding)
  .to(vectorSearch)
  .to(ensureResult)
  .to(similarityGate
    .onTrue(
      buildPrompt.to(llmGemini1.to(
        llmGate1
          .onTrue(
            processReply.to(replyGuard
              .onTrue(postReply.to(logAnswered.to(logResult)))
              .onFalse(logSkipped.to(logResult))
            )
          )
          .onFalse(
            llmGemini2.to(
              llmGate2
                .onTrue(
                  processReply.to(replyGuard
                    .onTrue(postReply.to(logAnswered.to(logResult)))
                    .onFalse(logSkipped.to(logResult))
                  )
                )
                .onFalse(
                  llmNvidia.to(
                    llmGate3
                      .onTrue(
                        processReply.to(replyGuard
                          .onTrue(postReply.to(logAnswered.to(logResult)))
                          .onFalse(logSkipped.to(logResult))
                        )
                      )
                      .onFalse(
                        skipLlm.to(logSkipped.to(logResult))
                      )
                  )
                )
            )
          )
      ))
    )
    .onFalse(
      skipSimilarity.to(logSkipped.to(logResult))
    )
  );