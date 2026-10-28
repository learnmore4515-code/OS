# Insurance Brokerage n8n Architecture — Design Document

**Date:** 2026-10-28  
**Author:** Claude Code (Principal Automation Engineer)  
**Client:** Peter's AI Automation Agency (insurance brokers, Kenya)  
**Status:** Approved for implementation

---

## 1. Executive Summary

Four n8n workflows that eradicate (1) chasing missing client documents/KYC and (2) renewal follow-up stalls for Kenyan insurance brokers. Works as a luxury concierge service: clients upload documents via WhatsApp, AI extracts structured data, and automated nudges with Magic Links keep the process moving until 100% document completion.

**Committed stack:** Airtable · Twilio (WhatsApp) · OpenAI GPT-4o + Whisper · Softr (Magic Links) · M-Pesa STK Push · Gmail Drafts · n8n native nodes.

---

## 2. Database Schema (Airtable)

Five tables, linked by record ID. No Postgres — Airtable is fastest to production, Softr Magic Links integrate natively, and Peter is capital-constrained.

### Table: Clients

| Field | Type | Description |
|-------|------|-------------|
| Record ID | Auto | Airtable record ID |
| Client Name | Single line text | Full name |
| Phone | Phone number | WhatsApp number (E.164) |
| Email | Email | Contact email |
| Company | Single line text | Brokerage / corporate client |
| Role | Single line text | Individual / HR / CEO / Decision-maker |
| Status | Single select | Active / Prospect / Lapsed |
| Created At | Created time | Auto |
| Updated At | Last modified time | Auto |
| KYC Complete | Checkbox | All documents collected |
| Nudge Count | Number | Auto-incremented by W2 |
| Last Nudge At | Date time | Timestamp of last nudge |
| Documents Required | Multi-select | National ID, KRA PIN, Logbook, Census, Signed Form |
| Documents Collected | Multi-select | Subset of above |
| Missing Documents | Formula | Difference between required and collected |
| Completion % | Formula | Collected / Required |

### Table: Quotes_Intake

| Field | Type | Description |
|-------|------|-------------|
| Record ID | Auto | Airtable record ID |
| Client (link) | Record link | → Clients |
| Quote Type | Single select | Motor / Health / Life / Property |
| Vehicle Registration | Single line text | Motor quotes |
| Chassis No | Single line text | Motor quotes |
| Make / Model | Single line text | Motor quotes |
| ID Number | Single line text | Extracted KYC |
| KRA PIN | Single line text | Extracted KYC |
| Dependent Count | Number | From voice census |
| Document Status | Single select | Pending / In Progress / Complete / Rejected |
| OCR Confidence | Number | 0–100, from GPT-4o |
| OCR Strike Count | Number | 0–2, blurry image retries |
| Magic Link Sent | Checkbox | W2 sent Magic Link |
| Magic Link URL | URL | Softr pre-filled link |
| Created At | Created time | Auto |
| Updated At | Last modified time | Auto |

### Table: Policies_Renewals

| Field | Type | Description |
|-------|------|-------------|
| Record ID | Auto | Airtable record ID |
| Client (link) | Record link | → Clients |
| Policy Number | Single line text | Existing policy |
| Policy Type | Single select | Motor / Health / Life / Property |
| Renewal Date | Date | Expiry date |
| Days to Renewal | Formula | Renewal Date − Today |
| Renewal Stage | Single select | 60D / 30D / 15D / 7D / Expired / Renewed |
| Premium Amount | Currency | KES |
| Inflation Adjusted | Currency | Rate update at 60D |
| Draft Terms | Long text | Broker sign-off draft |
| Sign-off Status | Single select | Pending / Approved / Rejected |
| STK Push Sent | Checkbox | M-Pesa triggered |
| Cover Note Sent | Checkbox | Instant cover note emailed |
| Magic Link URL | URL | Softr update link |
| Created At | Created time | Auto |
| Updated At | Last modified time | Auto |

### Table: Extracted_KYC

| Field | Type | Description |
|-------|------|-------------|
| Record ID | Auto | Airtable record ID |
| Client (link) | Record link | → Clients |
| Quote (link) | Record link | → Quotes_Intake |
| Document Type | Single select | National ID / KRA PIN / Logbook / Census / Signed Form |
| Source File URL | URL | WhatsApp media URL |
| Extracted Data | Long text | JSON from GPT-4o |
| Confidence Score | Number | 0–100 |
| Verified | Checkbox | Manual broker verification |
| Created At | Created time | Auto |

### Table: Nudge_Logs

| Field | Type | Description |
|-------|------|-------------|
| Record ID | Auto | Airtable record ID |
| Client (link) | Record link | → Clients |
| Quote (link) | Record link | → Quotes_Intake |
| Nudge Type | Single select | Document / Renewal / Escalation |
| Channel | Single select | WhatsApp / Email / Dashboard |
| Message Body | Long text | What was sent |
| Magic Link Included | Checkbox | |
| Response Received | Checkbox | Client replied |
| Escalated | Checkbox | Day 7 corporate escalation |
| Created At | Created time | Auto |

---

## 3. Workflow 1 — Intake & Vision Extraction (W1)

**Trigger:** WhatsApp Webhook (Twilio) — incoming media (images, PDFs, voice notes)

**Pattern:** Webhook Processing + AI Agent Workflow + Database Operations

### Node Flow

```
WhatsApp Webhook (Twilio)
    │
    ▼
IF (media type) ──► Voice ──► Whisper (OpenAI) ──► Set (structured JSON)
    │
    ├─► Image/PDF ──► GPT-4o Vision (strict JSON schema) ──► IF (confidence < 80%)
    │                                                  │
    │                                                  ├─► Pass ──► Update Airtable (Extracted_KYC)
    │                                                  └─► Fail ──► IF (strike count < 2)
    │                                                                │
    │                                                                ├─► Re-ask WhatsApp (clearer photo) + increment strike
    │                                                                └─► Mark "Requires Manual Verification" + alert broker (Softr)
    │
    ▼
Update Airtable (Quotes_Intake document status)
    │
    ▼
IF (100% documents complete)
    │
    ├─► Yes ──► Clear missing flags ──► Kill all W2 nudges for this record ──► Trigger W4 (Underwriter Brief)
    │
    └─► No ──► End (wait for next document)
```

### System Prompt — GPT-4o Vision Parser

You are a Kenyan insurance KYC extraction engine. Extract fields from ID cards, KRA PIN certificates, motor logbooks, and dependent census forms. Output STRICT JSON only, no markdown fences, no conversational text.

Schema:
```json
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
```

Rules:
- confidence < 80 → set is_readable: false
- If image is blurry or unreadable → is_readable: false, confidence: 0
- For voice transcripts → document_type: "dependent_census", parse names/DOBs/relationships into fields
- Never hallucinate. Null is preferred over guessing.

### JS Code Snippet — Document Completeness Check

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

### JS Code Snippet — Auto-Kill Nudges (at 100%)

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

---

## 4. Workflow 2 — Autonomous Nudge Loop (W2)

**Trigger:** Schedule Trigger — daily at 9:00 AM EAT (Nairobi)

**Pattern:** Scheduled Tasks + Database Operations + Error Handler

### Node Flow

```
Schedule Trigger (9:00 AM EAT)
    │
    ▼
Airtable Query (Quotes_Intake: Document Status != Complete)
    │
    ▼
SplitInBatches (batchSize: 50)
    │
    ▼
Code (filter: last_nudge > 48h OR never nudged)
    │
    ▼
IF (strike count < 2 AND missing documents exist)
    │
    ├─► Yes ──► WhatsApp Message (Magic Link + Interactive nudge)
    │             │
    │             ▼
    │           Airtable Update (increment nudge count, set last_nudge_at)
    │             │
    │             ▼
    │           Nudge Logs (create record)
    │
    └─► No ──► IF (corporate quote AND day 7 without response)
                │
                ├─► Yes ──► Halt bot messages ──► Gmail Draft (personalized to HR/CEO)
                │                                     │
                │                                     ▼
                │                                   Nudge Logs (escalation flag)
                │
                └─► No ──► End
```

### JS Code Snippet — Nudge Eligibility Filter

```javascript
// Code node: Determine if a record needs a nudge
const now = new Date();
const lastNudge = $json.last_nudge_at ? new Date($json.last_nudge_at) : null;
const hoursSinceNudge = lastNudge ? (now - lastNudge) / (1000 * 60 * 60) : Infinity;
const missingDocs = $json.missing_documents || [];
const strikeCount = $json.ocr_strike_count || 0;
const isComplete = $json.completion_pct === 100;

const needsNudge = !isComplete && missingDocs.length > 0 && hoursSinceNudge >= 48;
const shouldEscalate = $json.quote_type === "Motor" && hoursSinceNudge >= 168; // 7 days

return [{
  json: {
    ...$json,
    needs_nudge: needsNudge,
    should_escalate: shouldEscalate && !isComplete,
    hours_since_nudge: Math.round(hoursSinceNudge)
  }
}];
```

### JS Code Snippet — Magic Link Builder (Softr)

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

### WhatsApp Nudge Message Template

```
Hi {{client_name}},

We're still waiting on {{missing_documents}} to complete your {{quote_type}} insurance application.

Please upload them here: {{magic_link}}

You can also reply with photos directly on WhatsApp.

— {{brokerage_name}} Team
```

---

## 5. Workflow 3 — Renewal Engine (W3)

**Trigger:** Schedule Trigger — daily at 8:00 AM EAT (Nairobi)

**Pattern:** Scheduled Tasks + HTTP API Integration + Database Operations

### Node Flow

```
Schedule Trigger (8:00 AM EAT)
    │
    ▼
Airtable Query (Policies_Renewals: Days to Renewal <= 60 AND NOT Renewed)
    │
    ▼
Switch (Days to Renewal bucket)
    │
    ├─► 60D ──► Code (calculate inflation-adjusted premium)
    │           │
    │           ▼
    │         Airtable Update (draft terms + premium)
    │           │
    │           ▼
    │         Gmail (draft to broker for sign-off)
    │
    ├─► 30D ──► WhatsApp (Interactive buttons: Confirm Renewal / Update Coverage)
    │           │
    │           ▼
    │         IF (button: Confirm Renewal)
    │           │
    │           ├─► M-Pesa STK Push (premium deposit)
    │           │   │
    │           │   ▼
    │           │   Gmail (instant cover note email)
    │           │   │
    │           │   ▼
    │           │   Airtable Update (Renewed, cover note sent)
    │           │
    │           └─► IF (button: Update Coverage)
    │               │
    │               ▼
    │             WhatsApp (Magic Link to W1 intake)
    │               │
    │               ▼
    │             Airtable Update (route to W1)
    │
    ├─► 15D ──► WhatsApp (renewal reminder + Magic Link)
    │
    ├─► 7D ──► WhatsApp (final renewal notice + M-Pesa STK Push)
    │
    └─► Expired ──► WhatsApp (lapsed policy notice + reinstatement link)
```

### WhatsApp Interactive Button Configuration (W3 Enhancement 1)

Instead of text replies '1' or '2', use WhatsApp Native Quick Reply buttons:

**Node:** Twilio WhatsApp Message (interactive)

```json
{
  "body": "Your {{policy_type}} policy renews in {{days}} days. Renew as-is or update coverage?",
  "action": {
    "button": "Choose an option",
    "sections": [{
      "rows": [
        {
          "id": "renew_as_is",
          "title": "Confirm Renewal",
          "description": "Keep current coverage"
        },
        {
          "id": "update_coverage",
          "title": "Update Coverage",
          "description": "Add assets / change cover"
        }
      ]
    }]
  }
}
```

### JS Code Snippet — M-Pesa STK Push Payload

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
      Authorization: `Bearer {{ $json.access_token }}`,
      "Content-Type": "application/json"
    },
    body: {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: phone,
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: "https://your-n8n-instance/webhook/mpesa-callback",
      AccountReference: accountRef,
      TransactionDesc: transactionDesc
    }
  }
}];
```

### JS Code Snippet — Instant Cover Note Email

```javascript
// Code node: Build cover note email content
const clientName = $json.client_name;
const policyNumber = $json.policy_number;
const premium = $json.premium_amount;
const renewalDate = $json.renewal_date;

return [{
  json: {
    to: $json.client_email,
    subject: `Instant Cover Note - Policy ${policyNumber}`,
    body: `
Dear ${clientName},

Your insurance policy ${policyNumber} has been renewed.
Premium paid: KES ${premium}
Renewal effective: ${renewalDate}

This email serves as your instant cover note. The official policy document will follow within 24 hours.

— ${$json.brokerage_name}
    `
  }
}];
```

---

## 6. Workflow 4 — Underwriter Brief Generator (W4)

**Trigger:** Called by W1 when documents reach 100% completion

**Pattern:** HTTP API Integration + Database Operations + Error Handler

### Node Flow

```
Webhook (from W1: 100% complete)
    │
    ▼
Airtable Query (Extracted_KYC: client_id = trigger client)
    │
    ▼
Airtable Query (Quotes_Intake: client_id = trigger client)
    │
    ▼
Airtable Query (Clients: record_id = trigger client)
    │
    ▼
Merge (combine KYC + quote + client data)
    │
    ▼
Code (build underwriter brief HTML)
    │
    ▼
HTML → PDF (n8n or external service)
    │
    ▼
Gmail (send PDF + attachment download links to underwriter)
    │
    ▼
Airtable Update (brief sent status)
```

### System Prompt — Underwriter Brief Formatter

You are an underwriter brief generator for Kenyan insurance companies (Jubilee, Britam, APA, CIC). Format extracted KYC data into a standardized underwriter brief.

Output HTML only. Include:
- Client details (name, ID, KRA PIN, phone, email)
- Quote details (type, vehicle registration, chassis, make/model)
- Dependent census (names, DOBs, relationships)
- Document checklist with confidence scores
- Risk summary (missing docs, blurry images, manual verification flags)
- Broker recommendation

Use a clean table layout suitable for PDF rendering.

### JS Code Snippet — Underwriter Brief HTML Builder

```javascript
// Code node: Build HTML underwriter brief
const client = $json.client || {};
const quote = $json.quote || {};
const kyc = $json.kyc_records || [];

const kycRows = kyc.map(r => `
  <tr>
    <td>${r.document_type}</td>
    <td>${JSON.stringify(r.extracted_data || {})}</td>
    <td>${r.confidence_score}%</td>
    <td>${r.verified ? 'Verified' : 'Pending'}</td>
  </tr>
`).join('');

const attachmentLinks = kyc.map(r => `<li><a href="${r.source_file_url}">${r.document_type}</a></li>`).join('');

return [{
  json: {
    brief_html: `
<!DOCTYPE html>
<html>
<head>
<style>
body { font-family: Arial, sans-serif; margin: 20px; }
h1 { color: #1a365d; }
table { border-collapse: collapse; width: 100%; margin: 20px 0; }
th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
th { background-color: #f4f4f4; }
.risk { color: #d32f2f; font-weight: bold; }
.ok { color: #388e3c; font-weight: bold; }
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

<h2>Document Checklist</h2>
<table>
<tr><th>Document Type</th><th>Extracted Data</th><th>Confidence</th><th>Status</th></tr>
${kycRows}
</table>

<h2>Original Attachments</h2>
<ul>${attachmentLinks}</ul>

<h2>Risk Summary</h2>
<p>${quote.completion_pct === 100 ? '<span class="ok">All documents collected (100%)</span>' : '<span class="risk">Incomplete documents</span>'}</p>
<p>${quote.ocr_strike_count >= 2 ? '<span class="risk">Requires manual verification (2 OCR strikes)</span>' : ''}</p>

</body>
</html>
    `,
    attachment_download_links: attachmentLinks,
    underwriter_email: $json.underwriter_email || "underwriting@brokerage.co.ke"
  }
}];
```

---

## 7. Error Handling & Fallbacks (Deliverable 4)

### 7.1 Retry Logic

| Node Type | Retry Policy | Max Retries | Backoff |
|-----------|-------------|-------------|---------|
| HTTP Request (OpenAI, M-Pesa, Gmail) | Exponential backoff | 3 | 1s, 5s, 30s |
| Airtable (read/write) | Fixed delay | 3 | 5s |
| WhatsApp (Twilio) | Fixed delay | 2 | 10s |
| HTML → PDF | Fixed delay | 2 | 10s |

### 7.2 Error Trigger Pattern

Each workflow has an Error Trigger node at the top level:

```
Error Trigger ──► Code (categorize error) ──► IF (error type)
    │
    ├─► 5xx (server error) ──► Retry after delay ──► Resume workflow
    ├─► 4xx (client error) ──► Dead letter queue ──► Alert broker
    ├─► Timeout ──► Retry once ──► Dead letter queue if fails again
    └─► Auth error ──► Alert broker immediately (credential issue)
```

### 7.3 Dead Letter Queue (Airtable)

Table: `Error_Queue`

| Field | Type |
|-------|------|
| Record ID | Auto |
| Workflow Name | Single select |
| Record ID (source) | Single line text |
| Error Type | Single select |
| Error Message | Long text |
| Retry Count | Number |
| Resolved | Checkbox |
| Created At | Created time |

### 7.4 Low-Confidence Vision Exception Queue

When GPT-4O confidence < 80% after 2 strikes:
1. Airtable status → "Requires Manual Verification"
2. Broker alert in Softr dashboard (exception view)
3. Client receives WhatsApp: "Please visit our office or re-upload clearer documents"
4. No further automated nudges until broker clears the flag

### 7.5 M-Pesa STK Push Fallback

If STK Push fails (user cancels, network error):
1. Log failure in Nudge_Logs
2. Send WhatsApp: "Payment not completed. Please pay via M-Pesa PayBill directly."
3. Provide PayBill number and account reference
4. Broker receives Gmail alert for manual follow-up

### 7.6 Gmail Draft Fallback

If Gmail draft creation fails:
1. Log error
2. Send WhatsApp to broker: "Escalation email failed to draft. Please contact decision-maker manually."
3. Error Queue entry created

---

## 8. ODPC Data Protection Compliance (Enhancement 4)

### 8.1 Encryption at Rest

- Airtable: Enable field-level encryption for sensitive fields (National ID, KRA PIN, medical census data)
- n8n: All credentials stored via n8n credential system (never in text fields)
- WhatsApp media: Store temporary URLs only; delete after processing

### 8.2 Encryption in Transit

- All API calls use HTTPS/TLS 1.2+
- Twilio webhooks validated with Twilio signature
- OpenAI API calls via n8n OpenAI credential

### 8.3 Data Handling Rules

| Data Type | Sensitivity | Handling |
|-----------|-------------|----------|
| National ID | High | Encrypted field, limited access, log all reads |
| KRA PIN | High | Encrypted field, limited access, log all reads |
| Medical Census | High | Encrypted field, limited access, log all reads |
| Phone Number | Medium | Standard Airtable field |
| Email | Medium | Standard Airtable field |
| Policy Number | Medium | Standard Airtable field |

### 8.4 Audit Logging

All access to sensitive data logged in `Nudge_Logs` or separate `Audit_Log` table:
- Who accessed (broker email)
- What data (field name)
- When (timestamp)
- Purpose (nudge, brief, verification)

### 8.5 Data Retention

- Nudge logs: 24 months
- Extracted KYC: Retain for policy duration + 7 years (Kenyan insurance regulation)
- WhatsApp media: Delete after 30 days post-processing
- Email drafts: Delete after policy bound or 90 days

---

## 9. Cross-Workflow Coordination

Workflows communicate via Airtable, not n8n static data:

1. **W1 → W2**: When W1 marks 100% complete, W2's query excludes that record (no more nudges)
2. **W1 → W4**: W1 calls W4 webhook when documents complete; W4 generates underwriter brief
3. **W3 → W1**: When client selects "Update Coverage" in W3, W3 sends Magic Link; client goes through W1 intake again
4. **W2 → W2**: Daily schedule queries Airtable for pending nudges; state lives in Airtable (last_nudge_at, nudge_count)

---

## 10. Implementation Order

1. **Week 1**: Airtable base setup + W1 intake webhook (manual test)
2. **Week 2**: W1 GPT-4o vision + Whisper + quality gate + auto-kill
3. **Week 3**: W2 nudge loop + Magic Links + day-7 escalation
4. **Week 4**: W3 renewal engine + M-Pesa STK Push + cover notes
5. **Week 5**: W4 underwriter brief + PDF + attachment links
6. **Week 6**: Error handling + ODPC compliance + production testing

---

## 11. Next Steps

- [ ] Create Airtable base with 5 tables
- [ ] Set up Twilio WhatsApp webhook
- [ ] Configure OpenAI API credentials in n8n
- [ ] Build W1 in n8n canvas
- [ ] Validate with `validate_workflow` before activating
