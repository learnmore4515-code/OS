import { workflow, trigger, node, ifElse, splitInBatches } from '@n8n/workflow-sdk';

const scheduleTrigger = trigger({
  type: 'n8n-nodes-base.scheduleTrigger',
  version: 1,
  config: {
    name: 'Schedule Trigger',
    position: [240, 300],
    parameters: {
      rules: [{ hour: 8, minute: 0, timezone: 'Africa/Nairobi' }],
      options: {}
    }
  },
  output: [{}]
});

const airtableQueryPendingQuotes = node({
  type: 'n8n-nodes-base.airtable',
  version: 2.2,
  config: {
    name: 'Airtable Query Pending Quotes',
    position: [460, 300],
    parameters: {
      resource: 'record',
      operation: 'search',
      base: { __rl: true, mode: 'id', value: '={{ $json.airtable_base_id }}' },
      table: { __rl: true, mode: 'id', value: 'Quotes_Intake' },
      filterByFormula: "AND({Document Status} != 'Complete', {Document Status} != 'Requires Manual Verification')",
      returnAll: true,
      options: {}
    },
    credentials: { airtableOAuth2Api: newCredential('Airtable account') }
  },
  output: [{}]
});

const splitInBatchesNode = splitInBatches({
  version: 1,
  config: {
    name: 'SplitInBatches',
    position: [680, 300],
    parameters: { batchSize: 50, allItems: true }
  }
});

const codeNudgeEligibility = node({
  type: 'n8n-nodes-base.code',
  version: 1,
  config: {
    name: 'Code Nudge Eligibility',
    position: [900, 300],
    parameters: {
      jsCode: "const now = new Date();\nconst lastNudge = $json.last_nudge_at ? new Date($json.last_nudge_at) : null;\nconst hoursSinceNudge = lastNudge ? (now - lastNudge) / (1000 * 60 * 60) : Infinity;\nconst missingDocs = $json.missing_documents || [];\nconst isComplete = $json.completion_pct === 100;\nconst needsNudge = !isComplete && missingDocs.length > 0 && hoursSinceNudge >= 48;\nconst shouldEscalate = $json.quote_type === 'Motor' && hoursSinceNudge >= 168 && !isComplete;\nreturn [{ json: { ...$json, needs_nudge: needsNudge, should_escalate: shouldEscalate, hours_since_nudge: Math.round(hoursSinceNudge), missing_docs_count: missingDocs.length } }];"
    }
  },
  output: [{}]
});

const ifNeedsNudge = ifElse({
  version: 1,
  config: {
    name: 'IF Needs Nudge',
    position: [1120, 240],
    parameters: {
      conditions: {
        boolean: [{ value1: '={{ $json.needs_nudge }}', operation: 'equal', value2: true }]
      }
    }
  }
});

const codeBuildMagicLink = node({
  type: 'n8n-nodes-base.code',
  version: 1,
  config: {
    name: 'Code Build Magic Link',
    position: [1340, 160],
    parameters: {
      jsCode: "const baseUrl = 'https://your-app.softr.app/document-upload';\nconst recordId = $json.airtable_record_id;\nconst clientId = $json.client_record_id;\nconst quoteType = $json.quote_type || 'general';\nconst magicLink = baseUrl + '?record_id=' + encodeURIComponent(recordId) + '&client_id=' + encodeURIComponent(clientId) + '&quote_type=' + encodeURIComponent(quoteType);\nreturn [{ json: { magic_link: magicLink, magic_link_qr: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(magicLink) } }];"
    }
  },
  output: [{}]
});

const whatsappNudgeMessage = node({
  type: 'n8n-nodes-base.twilio',
  version: 1,
  config: {
    name: 'WhatsApp Nudge Message',
    position: [1560, 160],
    parameters: {
      resource: 'sms',
      operation: 'send',
      from: '={{ $json.twilio_whatsapp_number }}',
      to: '={{ $json.client_phone }}',
      toWhatsapp: true,
      message: '={{ "Hi " + $json.client_name + ", we are still waiting on " + $json.missing_documents.join(", ") + " to complete your " + $json.quote_type + " insurance application. Please upload here: " + $json.magic_link + " You can also reply with photos directly on WhatsApp. — " + $json.brokerage_name + " Team" }}'
    },
    credentials: { twilioApi: newCredential('Twilio account') }
  },
  output: [{}]
});

const airtableUpdateNudgeCount = node({
  type: 'n8n-nodes-base.airtable',
  version: 2.2,
  config: {
    name: 'Airtable Update Nudge Count',
    position: [1780, 160],
    parameters: {
      resource: 'record',
      operation: 'update',
      base: { __rl: true, mode: 'id', value: '={{ $json.airtable_base_id }}' },
      table: { __rl: true, mode: 'id', value: 'Quotes_Intake' },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          'Nudge Count': '={{ $json.nudge_count + 1 }}',
          'Last Nudge At': '={{ new Date().toISOString() }}',
          'Magic Link Sent': true,
          'Magic Link URL': '={{ $json.magic_link }}'
        }
      },
      options: {}
    },
    credentials: { airtableOAuth2Api: newCredential('Airtable account') }
  },
  output: [{}]
});

const airtableCreateNudgeLog = node({
  type: 'n8n-nodes-base.airtable',
  version: 2.2,
  config: {
    name: 'Airtable Create Nudge Log',
    position: [1780, 320],
    parameters: {
      resource: 'record',
      operation: 'create',
      base: { __rl: true, mode: 'id', value: '={{ $json.airtable_base_id }}' },
      table: { __rl: true, mode: 'id', value: 'Nudge_Logs' },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          Client: [{ id: '={{ $json.client_record_id }}' }],
          Quote: [{ id: '={{ $json.airtable_record_id }}' }],
          'Nudge Type': 'Document',
          Channel: 'WhatsApp',
          'Message Body': 'Nudge sent with Magic Link',
          'Magic Link Included': true,
          'Response Received': false,
          Escalated: false
        }
      },
      options: {}
    },
    credentials: { airtableOAuth2Api: newCredential('Airtable account') }
  },
  output: [{}]
});

const ifDay7Escalation = ifElse({
  version: 1,
  config: {
    name: 'IF Day 7 Escalation',
    position: [1120, 400],
    parameters: {
      conditions: {
        boolean: [{ value1: '={{ $json.should_escalate }}', operation: 'equal', value2: true }]
      }
    }
  }
});

const gmailDraftEscalation = node({
  type: 'n8n-nodes-base.gmail',
  version: 1,
  config: {
    name: 'Gmail Draft Escalation',
    position: [1340, 480],
    parameters: {
      resource: 'draft',
      operation: 'create',
      subject: '={{ "URGENT: Insurance renewal decision needed - " + $json.client_name + " - " + $json.policy_number }}',
      message: '={{ "Dear " + $json.decision_maker_name + ",\n\nThis is an automated escalation from " + $json.brokerage_name + " regarding " + $json.client_name + "\'s " + $json.policy_type + " insurance policy (" + $json.policy_number + ").\n\nThe policy renews in " + $json.days_to_renewal + " days. The client has not responded to automated WhatsApp nudges for 7 days. Bot messages have been halted.\n\nClient details:\n- Name: " + $json.client_name + "\n- Role: " + $json.client_role + "\n- Company: " + $json.client_company + "\n- Phone: " + $json.client_phone + "\n- Email: " + $json.client_email + "\n- Policy: " + $json.policy_number + "\n- Premium: KES " + $json.premium_amount + "\n- Renewal Date: " + $json.renewal_date + "\n- Last Nudge: " + $json.last_nudge_at + "\n\nPlease review and send when ready.\n\n--- " + $json.brokerage_name + " Insurance Automation System" }}',
      includeHtml: false,
      additionalFields: {
        toList: ['={{ $json.decision_maker_email }}']
      }
    },
    credentials: { gmailOAuth2: newCredential('Gmail account') }
  },
  output: [{}]
});

const airtableLogEscalation = node({
  type: 'n8n-nodes-base.airtable',
  version: 2.2,
  config: {
    name: 'Airtable Log Escalation',
    position: [1560, 480],
    parameters: {
      resource: 'record',
      operation: 'create',
      base: { __rl: true, mode: 'id', value: '={{ $json.airtable_base_id }}' },
      table: { __rl: true, mode: 'id', value: 'Nudge_Logs' },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          Client: [{ id: '={{ $json.client_record_id }}' }],
          Quote: [{ id: '={{ $json.airtable_record_id }}' }],
          'Nudge Type': 'Escalation',
          Channel: 'Email',
          'Message Body': 'Gmail draft created for executive escalation',
          'Magic Link Included': false,
          'Response Received': false,
          Escalated: true
        }
      },
      options: {}
    },
    credentials: { airtableOAuth2Api: newCredential('Airtable account') }
  },
  output: [{}]
});

const codeHaltBotMessages = node({
  type: 'n8n-nodes-base.code',
  version: 1,
  config: {
    name: 'Code Halt Bot Messages',
    position: [1340, 640],
    parameters: {
      jsCode: "return [{ json: { halt_nudges: true, airtable_record_id: $json.airtable_record_id, reason: 'day_7_escalation' } }];"
    }
  },
  output: [{}]
});

const airtableUpdateHaltFlag = node({
  type: 'n8n-nodes-base.airtable',
  version: 2.2,
  config: {
    name: 'Airtable Update Halt Flag',
    position: [1560, 640],
    parameters: {
      resource: 'record',
      operation: 'update',
      base: { __rl: true, mode: 'id', value: '={{ $json.airtable_base_id }}' },
      table: { __rl: true, mode: 'id', value: 'Quotes_Intake' },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          'Document Status': 'Escalation Pending',
          'Nudge Count': '={{ $json.nudge_count }}'
        }
      },
      options: {}
    },
    credentials: { airtableOAuth2Api: newCredential('Airtable account') }
  },
  output: [{}]
});

export default workflow('w2-autonomous-nudge-loop', 'W2 - Autonomous Nudge Loop')
  .add(scheduleTrigger)
  .to(airtableQueryPendingQuotes)
  .to(splitInBatchesNode
    .onDone(codeNudgeEligibility.to(ifNeedsNudge
      .onTrue(codeBuildMagicLink.to(whatsappNudgeMessage.to(airtableUpdateNudgeCount.to(airtableCreateNudgeLog))))
      .onFalse(ifDay7Escalation
        .onTrue(gmailDraftEscalation.to(airtableLogEscalation))
        .onFalse(codeHaltBotMessages.to(airtableUpdateHaltFlag))
      )
    ))
  );
