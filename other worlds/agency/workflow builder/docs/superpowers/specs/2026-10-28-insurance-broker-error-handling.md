# Error Handling & Fallbacks — Insurance Brokerage n8n Architecture

**Date:** 2026-10-28  
**Scope:** All 4 workflows (W1–W4)  
**Principle:** Validation passing is necessary, not sufficient. Every fallible node has an error branch.

---

## 1. Retry Logic by Node Type

| Node Type | Failure Classes | Retry Policy | Max Retries | Backoff | Fallback |
|-----------|----------------|--------------|-------------|---------|----------|
| HTTP Request (OpenAI GPT-4o, Whisper, M-Pesa, PDF service) | 5xx server errors, timeouts | Exponential backoff | 3 | 1s, 5s, 30s | Dead letter queue + broker alert |
| HTTP Request (Twilio WhatsApp) | 4xx/5xx, network errors | Fixed delay | 2 | 10s | Dead letter queue + WhatsApp fallback to SMS |
| Airtable (read/write) | Rate limit 429, 5xx | Fixed delay | 3 | 5s | Dead letter queue + manual broker entry |
| Gmail (draft/send) | Auth error 401, quota 429 | Fixed delay | 2 | 30s | Alert broker; draft fails closed (no auto-send) |
| Code (JS) | Runtime errors | n8n "Continue On Fail" | n/a | n/a | Error Trigger catches, routes to dead letter |
| Webhook (W1 intake, W4 trigger) | Invalid payload, missing fields | n/a | n/a | n/a | 400 response + error log |

### n8n "Continue On Fail" Configuration

On every HTTP Request and Airtable node, enable **Continue On Fail** = true. The subsequent IF node checks `$json.error` or `$json.statusCode` to route:

```
HTTP Request ──► IF (error present?)
                  │
                  ├─ YES ──► Error Handler (retry/dead letter)
                  │
                  └─ NO ───► Normal flow continues
```

---

## 2. Error Trigger Pattern (Per Workflow)

Each workflow has a top-level **Error Trigger** node that catches unhandled errors:

```
Error Trigger ──► Code (categorize error) ──► IF (error type)
    │
    ├─ 5xx (server error) ──► Code (build retry payload) ──► Resume workflow via webhook
    ├─ 4xx (client error) ──► Airtable (dead letter queue) ──► Alert broker (Softr dashboard)
    ├─ Timeout ──► Code (retry once) ──► IF (still failing) ──► Dead letter queue
    ├─ Auth error ──► Gmail (immediate alert to broker) ──► Credential rotation needed
    └─ Validation error ──► Airtable (dead letter queue) ──► Fix input data, manual reprocess
```

### Error Categorization Code Node

```javascript
// Code node: Categorize error for routing
const errorMessage = $json.error?.message || $json.message || 'Unknown error';
const statusCode = $json.error?.statusCode || $json.statusCode || null;

let errorType = 'unknown';
if (statusCode >= 500) errorType = 'server_error';
else if (statusCode === 429) errorType = 'rate_limit';
else if (statusCode === 401 || statusCode === 403) errorType = 'auth_error';
else if (statusCode >= 400) errorType = 'client_error';
else if (errorMessage.includes('timeout') || errorMessage.includes('ETIMEDOUT')) errorType = 'timeout';

return [{
  json: {
    ...$json,
    error_type: errorType,
    error_message: errorMessage,
    status_code: statusCode,
    timestamp: new Date().toISOString()
  }
}];
```

---

## 3. Dead Letter Queue (Airtable Table: Error_Queue)

| Field | Type | Description |
|-------|------|-------------|
| Record ID | Auto | Airtable record ID |
| Workflow Name | Single select | W1 / W2 / W3 / W4 |
| Source Record ID | Single line text | Airtable record ID that failed |
| Error Type | Single select | server_error / rate_limit / auth_error / client_error / timeout / validation |
| Error Message | Long text | Full error text |
| Retry Count | Number | Auto-incremented on retry attempts |
| Resolved | Checkbox | Manual broker resolution |
| Created At | Created time | When error occurred |
| Resolved At | Last modified time | When broker marked resolved |

### Dead Letter Code Node

```javascript
// Code node: Build dead letter queue entry
return [{
  json: {
    workflow_name: $json.workflow_name || 'unknown',
    source_record_id: $json.airtable_record_id || 'unknown',
    error_type: $json.error_type,
    error_message: $json.error_message,
    status_code: $json.status_code,
    retry_count: $json.retry_count || 0,
    resolved: false,
    timestamp: new Date().toISOString()
  }
}];
```

Broker reviews dead letter queue in Softr dashboard, fixes root cause, marks resolved, and manually reprocesses.

---

## 4. W1 — Vision Error Handling (Quality Gate)

### 4.1 Low Confidence (< 80%)

**Flow:**
1. GPT-4o returns `confidence < 80` → IF Confidence Gate → TRUE branch
2. IF Strike Count < 2 → WhatsApp re-ask for clearer photo + increment strike count in Airtable
3. IF Strike Count >= 2 → 2-Strike OCR Fallback (Enhancement 2):
   - Airtable status → "Requires Manual Verification"
   - WhatsApp message: "We've reviewed your documents twice and need manual verification."
   - Broker alerted in Softr dashboard exception view
   - No further automated nudges until broker clears flag

### 4.2 Blurry/Unreadable Image

**Flow:**
1. GPT-4o returns `is_readable: false` → treated as confidence 0 → IF Confidence Gate → TRUE
2. Same 2-strike flow as above

### 4.3 Whisper Transcription Failure

**Flow:**
1. Whisper returns error or empty transcript → retry once
2. If still failing → WhatsApp: "We couldn't process your voice message. Please type the details or send a photo instead."
3. Dead letter queue entry created

---

## 5. W2 — Nudge Loop Error Handling

### 5.1 WhatsApp Nudge Delivery Failure

**Flow:**
1. Twilio returns 4xx/5xx → retry once after 10s
2. If still failing → Dead letter queue + WhatsApp fallback to SMS (if client has SMS capability)
3. Airtable: nudge_count NOT incremented (failed nudge doesn't count)

### 5.2 Day-7 Gmail Draft Failure

**Flow:**
1. Gmail draft creation fails (auth error, quota) → alert broker via WhatsApp
2. Dead letter queue entry with error_type = 'auth_error' or 'rate_limit'
3. Broker manually contacts decision-maker (HR/CEO)
4. No silent failure — broker is always notified

### 5.3 Airtable Query Failure

**Flow:**
1. Airtable rate limit (429) → retry after 5s, up to 3 times
2. If still failing → workflow pauses, dead letter queue, broker alert
3. No partial nudge batch sent (all-or-nothing per batch)

---

## 6. W3 — Renewal Engine Error Handling

### 6.1 M-Pesa STK Push Failure

**Flow:**
1. M-Pesa returns error (user cancelled, insufficient funds, network) → log failure in Nudge_Logs
2. WhatsApp: "Payment not completed. Please pay via M-Pesa PayBill directly. PayBill: [number], Account: [reference]"
3. Gmail alert to broker for manual follow-up
4. Airtable: STK Push Sent = false, renewal stage unchanged
5. Client can retry at next daily run (8AM EAT)

### 6.2 Gmail Cover Note Failure

**Flow:**
1. Gmail send fails → dead letter queue
2. WhatsApp to client: "Your payment was received but cover note email failed. We'll resend shortly."
3. Broker alerted; cover note queued for next run

### 6.3 Interactive Button Webhook Missing

**Flow:**
1. Client doesn't click buttons within 24h → fallback: WhatsApp re-send with text options '1' or '2'
2. If no response after 3 attempts → day-7 escalation flow triggered

---

## 7. W4 — Underwriter Brief Error Handling

### 7.1 HTML → PDF Conversion Failure

**Flow:**
1. PDF service returns error → retry once
2. If still failing → send email without PDF attachment, with HTML body instead
3. Dead letter queue entry; broker notified to manually generate brief

### 7.2 Gmail Underwriter Email Failure

**Flow:**
1. Gmail send fails → retry once after 30s
2. If still failing → dead letter queue + broker alert
3. Airtable: brief_sent = false, can be re-triggered from W1 webhook

### 7.3 Missing KYC Records

**Flow:**
1. Airtable query returns 0 KYC records → W4 should not have been called (W1 only calls at 100% complete)
2. Defensive: log warning, send minimal brief with available data, mark for broker review

---

## 8. ODPC Data Protection Compliance (Enhancement 4)

### 8.1 Encryption at Rest

| Data Type | Sensitivity | Airtable Handling | n8n Handling |
|-----------|-------------|-------------------|---------------|
| National ID | High | Encrypted field (Airtable encryption) | Never stored in node parameters |
| KRA PIN | High | Encrypted field | Via n8n credential system only |
| Medical Census | High | Encrypted field | Via n8n credential system only |
| Phone Number | Medium | Standard field | Via n8n credential system |
| Email | Medium | Standard field | Via n8n credential system |
| Policy Number | Medium | Standard field | Via n8n credential system |

### 8.2 Encryption in Transit

- All API calls use HTTPS/TLS 1.2+
- Twilio webhook URLs use HTTPS with signature validation
- OpenAI API calls via n8n credential (API key in header, never in body)
- M-Pesa calls use Bearer token auth via n8n credential

### 8.3 Data Handling Rules

| Rule | Implementation |
|------|---------------|
| Secrets never in text fields | All API keys, tokens, passwords via n8n credential system |
| No logging of sensitive data | Code nodes never log National ID, KRA PIN, or census values to console |
| Temporary media cleanup | WhatsApp media URLs stored temporarily; files deleted after 30 days |
| Access logging | All reads of sensitive fields logged in Nudge_Logs / Audit_Log |
| Data retention | Nudge logs: 24 months; KYC: policy duration + 7 years; WhatsApp media: 30 days |

### 8.4 Audit Log Code Node

```javascript
// Code node: Log access to sensitive data (ODPC compliance)
return [{
  json: {
    accessed_by: $json.broker_email || 'system',
    accessed_at: new Date().toISOString(),
    data_fields: $json.sensitive_fields || [], // e.g., ['id_number', 'kra_pin']
    purpose: $json.access_purpose, // e.g., 'nudge', 'brief', 'verification'
    record_id: $json.airtable_record_id,
    workflow: $json.workflow_name
  }
}];
```

### 8.5 Broker Access Controls

- Softr dashboard role-based access: brokers can only see their own clients' data
- No client data exported to unsecured channels
- Underwriter emails contain only necessary KYC fields (not full document images)
- Password-protected PDF option available for high-sensitivity underwriters

---

## 9. Silent Failure Prevention

Every workflow implements these guards:

| Guard | Implementation |
|-------|---------------|
| No swallowed errors | Error Trigger on every workflow; no empty catch blocks |
| No floating promises | All HTTP Request nodes await response before proceeding |
| Consistent error shapes | All error outputs have `{error_type, error_message, status_code, timestamp}` |
| No stack trace leaks | Error messages sanitized before broker/Softr display |
| Retry policy documented | Each node type has explicit retry count and backoff |
| Dead letter queue | All unrecoverable errors land in Airtable Error_Queue for broker review |

### What "Silent Failure" Looks Like (and How We Prevent It)

- ❌ Filter node drops all items due to broken expression → shows success but sends nothing
  - ✅ Prevention: Inspect output values after test runs; validate expressions before activation
- ❌ Merge node silently drops 3rd input → data loss without error
  - ✅ Prevention: Wire Merge inputs deliberately; verify connections after build
- ❌ Code node JS error resolves to null → downstream nodes receive empty data
  - ✅ Prevention: All Code nodes return explicit `{json: {...}}` with fallback values
- ❌ Webhook returns 200 but workflow fails internally → client thinks it worked
  - ✅ Prevention: Webhook response mode = "lastNode"; only return 200 after successful processing

---

## 10. Validation Before Activation Checklist

Per n8n workflow patterns skill, all 4 workflows must pass 4 gates:

1. **Validate** — `validate_workflow` on full JSON. Fix every error, re-validate.
2. **Verify connections** — `n8n_get_workflow` after create/update; inspect `connections` object directly.
3. **Test** — `n8n_test_workflow` with sample data. Confirm output shape, fan-outs, webhook status/body/headers.
4. **Activate** — Only after gates 1–3 pass. Use `activateWorkflow` operation.

**Do not activate straight off clean validation.** A workflow that validates clean but drops data or double-sends is worse than one that never started.

---

## 11. Broker Dashboard Exception View (Softr)

The Softr dashboard displays:

1. **Dead Letter Queue** — failed records awaiting broker resolution
2. **Manual Verification Queue** — 2-strike OCR failures needing broker review
3. **Escalation Queue** — day-7 corporate quotes needing human outreach
4. **ODPC Audit Log** — who accessed sensitive data, when, and why

Broker actions from dashboard:
- Mark dead letter as resolved → reprocess record
- Clear manual verification flag → resume automated nudges
- Send escalation email manually → bypass automated draft
- Rotate credentials → fix auth errors
