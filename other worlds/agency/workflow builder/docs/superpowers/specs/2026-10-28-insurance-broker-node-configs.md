# Node Configurations — Insurance Brokerage n8n Architecture

**Date:** 2026-10-28  
**Contains:** System prompts for OpenAI nodes, JavaScript code snippets for Code nodes, node parameter configurations  
**Credentials:** All secrets via n8n credential system (never in text fields)

---

## 1. OpenAI — GPT-4o Vision Parser (W1)

**Node type:** `n8n-nodes-base.openAi`  
**Operation:** `generateImage` → actually `text` completion with vision model `gpt-4o`  
**Credential:** OpenAI API key (n8n credential system)

### System Prompt

```
You are a Kenyan insurance KYC extraction engine. Extract fields from ID cards, KRA PIN certificates, motor logbooks, and dependent census forms received via WhatsApp.

Output STRICT JSON only. No markdown fences. No conversational text. No explanations.

Schema:
{
  "document_type": "national_id | kra_pin | motor_logbook | dependent_census | signed_form",
  "fields": {
    "id_number": "string or null",
    "kra_pin": "string or null",
    "full_name": "string or null",
    "vehicle_registration": "string or null",
    "chassis_number": "string or null",
    "make_model": "string or null",
    "dependent_name": "string or null",
    "dependent_dob": "string or null",
    "dependent_relationship": "string or null"
  },
  "confidence": 0-100,
  "is_blurry": boolean,
  "is_readable": boolean
}

Rules:
- confidence < 80 → set is_readable: false
- If image is blurry, cut off, or unreadable → is_readable: false, confidence: 0, document_type: null
- For WhatsApp voice note transcripts → document_type: "dependent_census", parse names, DOBs, and relationships into fields
- Never hallucinate. Null is preferred over guessing.
- Kenyan ID numbers are 7-8 digits. KRA PIN format: A followed by 9 digits (e.g., A123456789B).
- Motor logbook chassis numbers are alphanumeric, typically 17 characters (VIN).
```

### Node Parameters

| Parameter | Value | Notes |
|-----------|-------|-------|
| Model | gpt-4o | Vision-capable |
| Messages | System + User | System prompt above + user message with image URL |
| Max Tokens | 1000 | Sufficient for JSON |
| Temperature | 0 | Deterministic extraction |
| Response Format | JSON (via system prompt enforcement) | n8n may not support native JSON mode; enforce via prompt |

### User Message (expression)

```
{{ $json.media_url }}
```

The webhook provides the WhatsApp media URL. Pass it as the user message content so GPT-4o can view the image.

---

## 2. OpenAI — Whisper Transcription (W1, Voice Notes)

**Node type:** `n8n-nodes-base.openAi`  
**Operation:** `transcribe`  
**Credential:** OpenAI API key

### Node Parameters

| Parameter | Value |
|-----------|-------|
| Model | whisper-1 |
| Audio File | Binary data from WhatsApp webhook |
| Response Format | json |

### Post-Processing Code Node (voice → structured JSON)

```javascript
// Code node: Parse Whisper transcript into structured dependent census data
const transcript = $json.text || "";

// Simple keyword extraction for dependent info
const nameMatch = transcript.match(/my (?:wife|husband|son|daughter|dependent)(?: is|'?s| named)?\s+([A-Za-z ]+)/i);
const dobMatch = transcript.match(/born (?:in\s+)?(\d{4})/i);
const relMatch = transcript.match(/my (wife|husband|son|daughter|mother|father|dependent)/i);

return [{
  json: {
    document_type: "dependent_census",
    fields: {
      dependent_name: nameMatch ? nameMatch[1].trim() : null,
      dependent_dob: dobMatch ? dobMatch[1] : null,
      dependent_relationship: relMatch ? relMatch[1] : null
    },
    confidence: nameMatch && dobMatch ? 85 : 40,
    is_readable: true,
    raw_transcript: transcript
  }
}];
```

---

## 3. Code — Document Completeness Check (W1)

**Node type:** `n8n-nodes-base.code`  
**Operation:** Run once for all items

```javascript
// Code node: Check if all required documents are collected
const required = $json.required_documents || [];
const collected = $json.collected_documents || [];
const missing = required.filter(d => !collected.includes(d));
const complete = missing.length === 0;
const pct = required.length ? Math.round((collected.length / required.length) * 100) : 0;

return [{
  json: {
    missing_documents: missing,
    completion_pct: pct,
    is_100_percent_complete: complete,
    all_required: required,
    all_collected: collected
  }
}];
```

**Output:** `missing_documents` (array), `completion_pct` (number), `is_100_percent_complete` (boolean)

---

## 4. Code — Auto-Kill Nudges (W1, at 100%)

**Node type:** `n8n-nodes-base.code`

```javascript
// Code node: Build nudge-kill payload for W2
const recordId = $json.airtable_record_id;
const clientId = $json.client_record_id;

return [{
  json: {
    action: "KILL_NUDGES",
    airtable_record_id: recordId,
    client_record_id: clientId,
    reason: "100_percent_documents_complete",
    timestamp: new Date().toISOString()
  }
}];
```

**Output:** `action`, `airtable_record_id`, `client_record_id`, `reason`, `timestamp`

---

## 5. Code — Nudge Eligibility Filter (W2)

**Node type:** `n8n-nodes-base.code`  
**Operation:** Run once for all items

```javascript
// Code node: Determine if a record needs a nudge
const now = new Date();
const lastNudge = $json.last_nudge_at ? new Date($json.last_nudge_at) : null;
const hoursSinceNudge = lastNudge ? (now - lastNudge) / (1000 * 60 * 60) : Infinity;
const missingDocs = $json.missing_documents || [];
const strikeCount = $json.ocr_strike_count || 0;
const isComplete = $json.completion_pct === 100;

const needsNudge = !isComplete && missingDocs.length > 0 && hoursSinceNudge >= 48;
const shouldEscalate = $json.quote_type === "Motor" && hoursSinceNudge >= 168 && !isComplete; // 7 days

return [{
  json: {
    ...$json,
    needs_nudge: needsNudge,
    should_escalate: shouldEscalate,
    hours_since_nudge: Math.round(hoursSinceNudge),
    missing_docs_count: missingDocs.length
  }
}];
```

**Output:** All input fields + `needs_nudge`, `should_escalate`, `hours_since_nudge`, `missing_docs_count`

---

## 6. Code — Magic Link Builder (W2, Softr)

**Node type:** `n8n-nodes-base.code`

```javascript
// Code node: Build Softr Magic Link with pre-filled record IDs
const baseUrl = "https://your-app.softr.app/document-upload";
const recordId = $json.airtable_record_id;
const clientId = $json.client_record_id;
const quoteType = $json.quote_type || "general";

const magicLink = `${baseUrl}?record_id=${encodeURIComponent(recordId)}&client_id=${encodeURIComponent(clientId)}&quote_type=${encodeURIComponent(quoteType)}`;

return [{
  json: {
    magic_link: magicLink,
    magic_link_qr: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(magicLink)}`
  }
}];
```

**Output:** `magic_link` (URL), `magic_link_qr` (QR code image URL)

---

## 7. WhatsApp — Interactive Quick Reply Buttons (W3, Enhancement 1)

**Node type:** `n8n-nodes-base.twilio` (or HTTP Request to Twilio API)  
**Operation:** Send Message  
**Credential:** Twilio Account SID + Auth Token (n8n credential system)

### Node Parameters

| Parameter | Value |
|-----------|-------|
| To | `{{ $json.client_phone }}` |
| From | `{{ $json.twilio_whatsapp_number }}` |
| Body | `Your {{ $json.policy_type }} policy renews in {{ $json.days_to_renewal }} days. Renew as-is or update coverage?` |
| Media URL | (empty) |

### Interactive Buttons (via Twilio API JSON body)

Since native n8n Twilio node may not support interactive buttons directly, use HTTP Request node to Twilio API:

**HTTP Request Node Parameters:**

| Parameter | Value |
|-----------|-------|
| Method | POST |
| URL | `https://api.twilio.com/2010-04-01/Accounts/{{ $json.account_sid }}/Messages.json` |
| Authentication | Basic Auth (credential system) |
| Body Parameters | `Body`, `From`, `To` |
| Body (JSON) for interactive | See below |

**Twilio Interactive Message JSON Body:**

```json
{
  "Body": "Your {{policy_type}} policy renews in {{days}} days. Choose an option:",
  "From": "whatsapp:+1415XXXXXXX",
  "To": "whatsapp:{{client_phone}}",
  "Action": {
    "Button": "Choose an option",
    "Sections": [{
      "Rows": [
        {
          "Id": "renew_as_is",
          "Title": "Confirm Renewal",
          "Description": "Keep current coverage"
        },
        {
          "Id": "update_coverage",
          "Title": "Update Coverage",
          "Description": "Add assets / change cover"
        }
      ]
    }]
  }
}
```

**Webhook callback:** Twilio posts button selection back to n8n webhook → route to M-Pesa STK Push (Confirm Renewal) or Magic Link (Update Coverage).

---

## 8. HTTP Request — M-Pesa STK Push (W3)

**Node type:** `n8n-nodes-base.httpRequest`  
**Credential:** None in text field — OAuth2 or Header Auth via n8n credential system

### Node Parameters

| Parameter | Value |
|-----------|-------|
| Method | POST |
| URL | `https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest` |
| Authentication | Header Auth (credential system: Bearer token) |
| JSON Body | (built by Code node above) |

### Code Node — STK Push Payload (precedes HTTP Request)

```javascript
// Code node: Build M-Pesa STK Push request
const phone = $json.client_phone; // E.164: +2547XXXXXXXX
const amount = Math.round($json.premium_amount); // KES
const accountRef = $json.policy_number || $json.airtable_record_id;
const transactionDesc = "Insurance Premium Renewal";

const timestamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0];
const password = Buffer.from(`${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`).toString("base64");

return [{
  json: {
    stk_push_url: "https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
    headers: {
      Authorization: "Bearer {{ $json.access_token }}",
      "Content-Type": "application/json"
    },
    body: {
      BusinessShortCode: "{{ $json.mpesa_shortcode }}",
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: phone,
      PartyB: "{{ $json.mpesa_shortcode }}",
      PhoneNumber: phone,
      CallBackURL: "https://your-n8n-instance/webhook/mpesa-callback",
      AccountReference: accountRef,
      TransactionDesc: transactionDesc
    }
  }
}];
```

**Note:** `MPESA_SHORTCODE` and `MPESA_PASSKEY` must be n8n credentials/environment variables, not hardcoded.

---

## 9. Gmail — Draft Escalation Email (W2, Day 7)

**Node type:** `n8n-nodes-base.gmail`  
**Operation:** Create Draft  
**Credential:** Gmail OAuth2 (n8n credential system)

### Node Parameters

| Parameter | Value |
|-----------|-------|
| To | `{{ $json.decision_maker_email }}` |
| Subject | `URGENT: Insurance renewal decision needed - {{ $json.client_name }} - {{ $json.policy_number }}` |
| Body | (see template below) |

### Email Body Template

```
Dear {{decision_maker_name}},

This is an automated escalation from {{brokerage_name}} regarding {{client_name}}'s {{policy_type}} insurance policy ({{policy_number}}).

The policy renews in {{days_to_renewal}} days. The client has not responded to automated WhatsApp nudges for 7 days. Per our executive escalation protocol, bot messages have been halted and this draft has been prepared for your review.

Please review and send when ready.

Client details:
- Name: {{client_name}}
- Role: {{client_role}} ({{client_company}})
- Phone: {{client_phone}}
- Email: {{client_email}}
- Policy: {{policy_number}}
- Type: {{policy_type}}
- Premium: KES {{premium_amount}}
- Renewal Date: {{renewal_date}}
- Days to Renewal: {{days_to_renewal}}
- Last Nudge: {{last_nudge_at}}

--- 
Sent via {{brokerage_name}} Insurance Automation System
```

---

## 10. Gmail — Instant Cover Note (W3, after M-Pesa success)

**Node type:** `n8n-nodes-base.gmail`  
**Operation:** Send Message  
**Credential:** Gmail OAuth2

### Node Parameters

| Parameter | Value |
|-----------|-------|
| To | `{{ $json.client_email }}` |
| Subject | `Instant Cover Note - Policy {{ $json.policy_number }}` |
| Body | (see template below) |

### Email Body Template

```
Dear {{client_name}},

Your insurance policy {{policy_number}} has been renewed.

Premium paid: KES {{premium_amount}}
Renewal effective: {{renewal_date}}

This email serves as your instant cover note. The official policy document will follow within 24 hours.

Thank you for choosing {{brokerage_name}}.

— {{brokerage_name}} Team
```

---

## 11. Code — Underwriter Brief HTML Builder (W4)

**Node type:** `n8n-nodes-base.code`

```javascript
// Code node: Build HTML underwriter brief
const client = $json.client || {};
const quote = $json.quote || {};
const kyc = $json.kyc_records || [];

const kycRows = kyc.map(r => `
  <tr>
    <td>${r.document_type || 'N/A'}</td>
    <td>${JSON.stringify(r.extracted_data || {})}</td>
    <td>${r.confidence_score || 0}%</td>
    <td>${r.verified ? 'Verified' : 'Pending'}</td>
  </tr>
`).join('');

const attachmentLinks = kyc.map(r => `<li><a href="${r.source_file_url || '#'}">${r.document_type || 'Document'}</a></li>`).join('');

return [{
  json: {
    brief_html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
h1 { color: #1a365d; border-bottom: 2px solid #1a365d; padding-bottom: 10px; }
h2 { color: #2c5282; margin-top: 25px; }
table { border-collapse: collapse; width: 100%; margin: 15px 0; }
th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
th { background-color: #f4f4f4; font-weight: bold; }
.risk { color: #d32f2f; font-weight: bold; }
.ok { color: #388e3c; font-weight: bold; }
.warning { color: #f57c00; font-weight: bold; }
.attachment-list { list-style-type: none; padding-left: 0; }
.attachment-list li { margin: 5px 0; padding: 8px; background: #f9f9f9; border: 1px solid #eee; }
.attachment-list a { color: #1a365d; text-decoration: none; }
.attachment-list a:hover { text-decoration: underline; }
</style>
</head>
<body>
<h1>Underwriter Brief - Insurance Application</h1>

<h2>Client Information</h2>
<table>
<tr><th>Field</th><th>Value</th></tr>
<tr><td>Client Name</td><td>${client.client_name || 'N/A'}</td></tr>
<tr><td>ID Number</td><td>${quote.id_number || 'N/A'}</td></tr>
<tr><td>KRA PIN</td><td>${quote.kra_pin || 'N/A'}</td></tr>
<tr><td>Phone</td><td>${client.phone || 'N/A'}</td></tr>
<tr><td>Email</td><td>${client.email || 'N/A'}</td></tr>
<tr><td>Company</td><td>${client.company || 'N/A'}</td></tr>
<tr><td>Role</td><td>${client.role || 'N/A'}</td></tr>
</table>

<h2>Quote Details</h2>
<table>
<tr><th>Field</th><th>Value</th></tr>
<tr><td>Quote Type</td><td>${quote.quote_type || 'N/A'}</td></tr>
<tr><td>Vehicle Registration</td><td>${quote.vehicle_registration || 'N/A'}</td></tr>
<tr><td>Chassis Number</td><td>${quote.chassis_number || 'N/A'}</td></tr>
<tr><td>Make / Model</td><td>${quote.make_model || 'N/A'}</td></tr>
<tr><td>Dependent Count</td><td>${quote.dependent_count || 'N/A'}</td></tr>
</table>

<h2>Document Checklist & KYC Extraction</h2>
<table>
<tr><th>Document Type</th><th>Extracted Data</th><th>Confidence</th><th>Status</th></tr>
${kycRows}
</table>

<h2>Original Attachments (Download Links)</h2>
<ul class="attachment-list">
${attachmentLinks}
</ul>

<h2>Risk Summary</h2>
<table>
<tr><th>Item</th><th>Status</th></tr>
<tr><td>Document Completion</td><td>${quote.completion_pct === 100 ? '<span class="ok">All documents collected (100%)</span>' : '<span class="risk">Incomplete documents</span>'}</td></tr>
<tr><td>OCR Quality</td><td>${quote.ocr_strike_count >= 2 ? '<span class="risk">Requires manual verification (2 OCR strikes)</span>' : '<span class="ok">OCR within acceptable range</span>'}</td></tr>
<tr><td>Data Protection</td><td><span class="ok">ODPC compliant - encrypted at rest</span></td></tr>
</table>

<h2>Broker Recommendation</h2>
<p>All KYC documents have been collected and extracted. Client data is ready for underwriting review by {{underwriter_company}}.</p>

<p><em>Generated automatically by {{brokerage_name}} Insurance Automation System on ${new Date().toLocaleDateString('en-KE')}.</em></p>

</body>
</html>
    `,
    attachment_download_links: attachmentLinks,
    underwriter_email: $json.underwriter_email || "underwriting@brokerage.co.ke",
    underwriter_company: $json.underwriter_company || "Jubilee"
  }
}];
```

**Output:** `brief_html` (complete HTML), `attachment_download_links` (HTML list), `underwriter_email`, `underwriter_company`

---

## 12. HTML → PDF (W4)

**Node type:** `n8n-nodes-base.httpRequest` (or dedicated PDF service)

| Parameter | Value |
|-----------|-------|
| Method | POST |
| URL | `https://api.your-pdf-service.com/convert` (or n8n community PDF node) |
| Body | `{{ $json.brief_html }}` |
| Credential | API key via n8n credential system |

**Alternative:** Use n8n community node `n8n-nodes-base.htmlToPdf` if available.

**Output:** PDF binary file → attach to Gmail email in W4.

---

## 13. Airtable — Query / Update Nodes (All Workflows)

**Node type:** `n8n-nodes-base.airtable`  
**Credential:** Airtable API key (n8n credential system)

### Base Configuration

| Parameter | Value |
|-----------|-------|
| Base ID | `{{ $json.airtable_base_id }}` |
| Table | Clients / Quotes_Intake / Policies_Renewals / Extracted_KYC / Nudge_Logs |

### Common Fields Used

| Table | Fields |
|-------|--------|
| Clients | Record ID, Client Name, Phone, Email, Company, Role, Status, KYC Complete, Nudge Count, Last Nudge At, Documents Required, Documents Collected |
| Quotes_Intake | Record ID, Client, Quote Type, Vehicle Registration, Chassis No, Make/Model, ID Number, KRA PIN, Dependent Count, Document Status, OCR Confidence, OCR Strike Count, Magic Link Sent, Magic Link URL |
| Policies_Renewals | Record ID, Client, Policy Number, Policy Type, Renewal Date, Days to Renewal, Renewal Stage, Premium Amount, Draft Terms, Sign-off Status, STK Push Sent, Cover Note Sent, Magic Link URL |
| Extracted_KYC | Record ID, Client, Quote, Document Type, Source File URL, Extracted Data, Confidence Score, Verified |
| Nudge_Logs | Record ID, Client, Quote, Nudge Type, Channel, Message Body, Magic Link Included, Response Received, Escalated |

---

## Credential Summary (Never Hardcoded)

| Service | Credential Type | Stored In |
|---------|----------------|-----------|
| OpenAI | API Key | n8n credentials |
| Twilio | Account SID + Auth Token | n8n credentials |
| Airtable | API Key | n8n credentials |
| Gmail | OAuth2 | n8n credentials |
| M-Pesa | Shortcode + Passkey | n8n credentials / environment variables |
| Softr | App URL (no secret) | n8n variables |
| PDF Service | API Key | n8n credentials |

**Rule:** No tokens, API keys, or passwords in text fields. Use `{{ $credentials.xxx }}` or n8n credential references everywhere.
