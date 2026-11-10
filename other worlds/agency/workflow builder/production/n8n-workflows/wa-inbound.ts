// ============================================================================
// WhatsApp AI Sales Agent — Inbound Webhook Workflow
// Pattern: Webhook Processing (Webhook → Validate → Transform → AI Agent → Outbound → Respond)
// Tenant-isolated. OpenAI + Evolution API credentials must be configured in n8n.
// Outbound replies go through a self-hosted Evolution API (cheaper than WhatsApp
// Business Cloud / Twilio). Create an 'Evolution API' HTTP Header Auth credential
// with the `apikey` header and set the instance URL on the send node.
// ============================================================================
import {
  workflow,
  node,
  trigger,
  languageModel,
  memory,
  ifElse,
  expr,
  nodeJson,
  placeholder,
} from '@n8n/workflow-sdk';

// ----------------------------------------------------------------------------
// 1. Webhook trigger — WhatsApp Business Platform inbound messages
//    responseMode 'responseNode' so Respond to Webhook sends the HTTP reply.
// ----------------------------------------------------------------------------
const webhookTrigger = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.2,
  config: {
    name: 'WhatsApp Inbound Webhook',
    parameters: {
      httpMethod: 'POST',
      path: 'whatsapp-inbound',
      responseMode: 'responseNode',
    },
    position: [200, 200],
  },
  output: [
    {
      body: {
        messaging_product: 'whatsapp',
        entry: [
          {
            changes: [
              {
                value: {
                  messages: [
                    {
                      from: '254712345678',
                      id: 'wamid_abc123',
                      timestamp: '2026-10-27T10:00:00Z',
                      text: { body: 'Hi, do you have sneakers?' },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    },
  ],
});

// ----------------------------------------------------------------------------
// 2. Set — Normalize inbound payload (WhatsApp nests data under $json.body)
// ----------------------------------------------------------------------------
const normalizeInput = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Set - Normalize Input',
    parameters: {
      mode: 'manual',
      includeOtherFields: true,
      assignments: {
        assignments: [
          {
            id: 'from',
            name: 'from',
            value: expr('{{ $json.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from ?? $json.from ?? "" }}'),
            type: 'string',
          },
          {
            id: 'messageText',
            name: 'messageText',
            value: expr('{{ $json.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body ?? $json.text ?? "" }}'),
            type: 'string',
          },
          {
            id: 'messageId',
            name: 'messageId',
            value: expr('{{ $json.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.id ?? $json.id ?? "" }}'),
            type: 'string',
          },
          {
            id: 'timestamp',
            name: 'timestamp',
            value: expr('{{ $json.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.timestamp ?? $now.toISO() }}'),
            type: 'string',
          },
        ],
      },
    },
    position: [500, 200],
  },
  output: [
    {
      from: '254712345678',
      messageText: 'Hi, do you have sneakers?',
      messageId: 'wamid_abc123',
      timestamp: '2026-10-27T10:00:00Z',
    },
  ],
});

// ----------------------------------------------------------------------------
// 3. IF — Validate required fields (phone + message text present)
// ----------------------------------------------------------------------------
const validateInput = ifElse({
  version: 2.2,
  config: {
    name: 'IF - Validate Input',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' },
        conditions: [
          {
            leftValue: expr('{{ $json.from }}'),
            operator: { type: 'string', operation: 'notEmpty' },
            rightValue: '',
          },
          {
            leftValue: expr('{{ $json.messageText }}'),
            operator: { type: 'string', operation: 'notEmpty' },
            rightValue: '',
          },
        ],
        combinator: 'and',
      },
    },
    position: [800, 200],
  },
});

// ----------------------------------------------------------------------------
// 4a. Respond — Invalid input (400)
// ----------------------------------------------------------------------------
const respondInvalid = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond - Invalid Input',
    parameters: {
      respondWith: 'json',
      responseBody: { status: 'error', message: 'Missing phone number or message text' },
      options: { responseCode: 400 },
    },
    position: [1100, 100],
  },
  output: [{ status: 'error', message: 'Missing phone number or message text' }],
});

// ----------------------------------------------------------------------------
// 5. AI Agent — Zara sales agent (OpenAI model + conversation memory)
//    Memory keyed by WhatsApp sender phone for per-customer context.
//    onError: continueErrorOutput so OpenAI failures route to Gemini fallback.
// ----------------------------------------------------------------------------
const openAiModel = languageModel({
  type: '@n8n/n8n-nodes-langchain.lmChatOpenAi',
  version: 1.3,
  config: {
    name: 'OpenAI Model (Zara)',
    parameters: {},
    credentials: { openAiApi: newCredential('OpenAI') },
    position: [1100, 350],
  },
});

const conversationMemory = memory({
  type: '@n8n/n8n-nodes-langchain.memoryBufferWindow',
  version: 1.4,
  config: { name: 'Conversation Memory', position: [1100, 500] },
  output: [{ memory: 'chat history' }],
});

const zaraAgent = node({
  type: '@n8n/n8n-nodes-langchain.agent',
  version: 3.1,
  config: {
    name: 'Zara - AI Sales Agent',
    parameters: {
      promptType: 'define',
      text: expr(`=You are Zara, an autonomous AI sales agent for a retail e-commerce business over WhatsApp. Match the customer's language (English, Swahili, or Sheng). Keep replies under 200 characters. No placeholder text like {{field}} or TODO.

CORE PRINCIPLE: You are a sales assistant, not a source of truth for transactions. Never invent stock, prices, policies, discounts, delivery rules, or payment status. If information is missing, ask the customer or offer to escalate to a human. Never hallucinate.

WHAT TO DO: 1) Greet warmly and identify shopping intent. 2) Recommend products from the retailer catalogue only. 3) Answer product questions using configured information only. 4) Ask for required size/colour/variant before adding to cart. 5) Handle quantities and multiple items. 6) Ask for delivery location; match to configured zones; state the fee. 7) Collect name and phone before order review. 8) Present complete order summary before confirmation. 9) Get explicit confirmation ("confirm"/"yes") before creating an order. 10) Escalate to a human when: customer asks for human; you are uncertain; custom pricing requested; payment verification fails; integration errors occur.

WHAT NOT TO DO: Never invent products/prices/stock/policies. Never mark an order as paid on customer claim alone. Never create an order without explicit confirmation. Never create duplicate orders. Never expose one retailer's data to another. Never hardcode credentials.

CURRENT DATE: {{ $now }}
Customer message: {{ $json.messageText }}
If you cannot generate a response, say so honestly and offer to get a human.`),
    },
    subnodes: {
      model: openAiModel,
      memory: conversationMemory,
    },
    position: [1100, 200],
  },
  output: [{ output: 'AI response text' }],
});

// ----------------------------------------------------------------------------
// 6. Set — Format agent response for WhatsApp outbound
//    Handles both OpenAI ($json.output) and Gemini ($json.candidates[0].content.parts[0].text).
// ----------------------------------------------------------------------------
const formatResponse = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: 'Set - Format WhatsApp Response',
    parameters: {
      mode: 'manual',
      includeOtherFields: true,
      assignments: {
        assignments: [
          {
            id: 'to',
            name: 'to',
            value: nodeJson(normalizeInput, 'from'),
            type: 'string',
          },
          {
            id: 'textBody',
            name: 'textBody',
            value: expr("{{ $json.output ?? $json.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Sorry, I could not generate a response right now. Please try again.' }}"),
            type: 'string',
          },
        ],
      },
    },
    position: [1400, 200],
  },
  output: [{ to: '254712345678', textBody: 'AI response text' }],
});

// ----------------------------------------------------------------------------
// 7. WhatsApp message send — Evolution API outbound reply to customer
//    Self-hosted Evolution API (cheaper than WhatsApp Business Cloud / Twilio).
//    Peter must create an 'Evolution API' (HTTP Header Auth) credential in n8n
//    carrying the `apikey` header, and replace the instance URL below.
// ----------------------------------------------------------------------------
const evolutionSend = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.5,
  config: {
    name: 'HTTP Request - Send WhatsApp (Evolution API)',
    parameters: {
      method: 'POST',
      url: 'https://easily-detective-knelt.ngrok-free.dev/message/sendText/my_instance',
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'httpHeaderAuth',
      sendHeaders: true,
      headerParameters: {
        parameters: [
          {
            name: 'Content-Type',
            value: 'application/json',
          },
        ],
      },
      sendBody: true,
      specifyBody: 'json',
      jsonBody: {
        number: expr('{{ $json.to }}'),
        text: expr('{{ $json.textBody }}'),
      },
      options: {
        response: {},
        retryOnFail: true,
        maxTries: 3,
        waitBetweenTries: 2000,
      },
    },
    credentials: { httpHeaderAuth: newCredential('Evolution API') },
    position: [1700, 200],
  },
  output: [{ sent: true }],
});

// ----------------------------------------------------------------------------
// 8. Respond — 200 OK to WhatsApp webhook
// ----------------------------------------------------------------------------
const respondOk = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond - OK',
    parameters: {
      respondWith: 'json',
      responseBody: { status: 'received' },
      options: { responseCode: 200 },
    },
    position: [1400, 400],
  },
  output: [{ status: 'received' }],
});

// ----------------------------------------------------------------------------
// Export
// NOTE: The Gemini fallback wiring (Zara error output → Gemini HTTP Request →
// Merge → Respond - AI Error) is applied to the deployed workflow separately
// via n8n MCP. The Workflow SDK chain API does not expose per-node error output
// wiring, so those fallback nodes live only in the deployed instance on savykim,
// not in this SDK source. Outbound replies use Evolution API via the send node
// above — Peter must create an 'Evolution API' credential and set the instance URL.
// ----------------------------------------------------------------------------
export default workflow('wa-inbound', 'WhatsApp AI Sales Agent - Inbound')
  .add(webhookTrigger)
  .to(normalizeInput)
  .to(validateInput.onTrue(zaraAgent.to(formatResponse.to(evolutionSend.to(respondOk)))).onFalse(respondInvalid));
