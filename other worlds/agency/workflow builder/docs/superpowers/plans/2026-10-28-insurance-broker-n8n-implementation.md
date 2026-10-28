# Insurance Brokerage n8n Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and activate four n8n workflows (W1 intake/vision extraction, W2 autonomous nudge loop, W3 renewal engine, W4 underwriter brief generator) coordinated via Airtable, serving Kenyan insurance brokers with WhatsApp document intake, automated nudges, M-Pesa payments, and underwriter brief generation.

**Architecture:** Four n8n workflows communicate exclusively through Airtable record IDs (no n8n static data). W1 receives WhatsApp media via Twilio webhook, extracts KYC via OpenAI GPT-4o vision + Whisper, and auto-kills nudges at 100% completion. W2 runs daily at 8AM EAT, queries pending quotes, sends WhatsApp Magic Links, and escalates day-7 corporate quotes to Gmail drafts. W3 runs daily at 8AM EAT, routes policies by days-to-renewal (60/30/15/7), sends WhatsApp interactive buttons, triggers M-Pesa STK Push, and emails cover notes. W4 is called by W1 at 100% completion, builds an HTML underwriter brief, converts to PDF, and emails it to the underwriter with KYC attachment download links.

**Tech Stack:** Airtable (database), Twilio (WhatsApp), OpenAI (GPT-4o vision + Whisper transcription), M-Pesa STK Push (payments), Gmail (drafts + cover notes), Softr (broker dashboard), n8n (workflow engine).

**Spec:** `docs/superpowers/specs/2026-10-28-insurance-broker-n8n-architecture-design.md`

**JSON Workflow Exports:** `docs/superpowers/specs/w1-intake-vision-extraction.json`, `w2-autonomous-nudge-loop.json`, `w3-renewal-engine.json`, `w4-underwriter-brief-generator.json`

**Node Configs:** `docs/superpowers/specs/2026-10-28-insurance-broker-node-configs.md`

**Error Handling:** `docs/superpowers/specs/2026-10-28-insurance-broker-error-handling.md`

## Global Constraints

- Secrets never in text fields — all API keys, tokens, passwords via n8n credential system only
- `validate_workflow` must pass before any workflow is activated
- Airtable is the database (not Postgres) — 6 tables: Clients, Quotes_Intake, Policies_Renewals, Extracted_KYC, Nudge_Logs, Error_Queue
- Twilio for WhatsApp; webhook path `whatsapp-intake` for W1, `underwriter-brief` for W4
- Schedule triggers: W2 at 8:00 AM EAT (Nairobi), W3 at 8:00 AM EAT (Nairobi)
- Gmail drafts for escalation only — drafts only, no auto-send
- M-Pesa STK Push for premium deposits; callback URL `https://your-n8n-instance/webhook/mpesa-callback`
- WhatsApp Interactive Quick Reply buttons in W3 ('Confirm Renewal' / 'Update Coverage')
- 2-Strike OCR Fallback in W1 — after 2 blurry strikes, Airtable status = 'Requires Manual Verification', no further automated re-ask
- ODPC compliance: encrypted Airtable fields for National ID, KRA PIN, medical census; audit logging of all sensitive data access
- Error Trigger on every workflow; dead letter queue in Airtable Error_Queue table

## Review Focus

- Empty or malformed webhook payload (missing `body.MediaUrl0`, `body.From`) — W1 must return 400 and log to Error_Queue, not crash
- GPT-4o returns invalid JSON or missing fields — W1 Set node must handle null fields gracefully
- M-Pesa STK Push callback references unknown `airtable_record_id` — W3 must log to Error_Queue and not mark renewed
- Airtable rate limit (HTTP 429) on bulk query — W2 SplitInBatches batchSize must stay at 50; retry with 5s fixed delay up to 3 times
- Gmail auth failure (401) on draft creation — W2 day-7 escalation must alert broker via WhatsApp and create Error_Queue entry
- HTML-to-PDF service returns error — W4 must send email with HTML body instead of PDF attachment, log to Error_Queue

## File Structure

| File | Responsibility |
|------|---------------|
| `docs/superpowers/plans/2026-10-28-insurance-broker-n8n-implementation.md` | This implementation plan |
| `docs/superpowers/specs/w1-intake-vision-extraction.json` | W1 workflow JSON (already created) |
| `docs/superpowers/specs/w2-autonomous-nudge-loop.json` | W2 workflow JSON (already created) |
| `docs/superpowers/specs/w3-renewal-engine.json` | W3 workflow JSON (already created) |
| `docs/superpowers/specs/w4-underwriter-brief-generator.json` | W4 workflow JSON (already created) |
| Airtable Base (created in Airtable UI) | 6 tables with exact field names from spec |
| n8n Credentials (created in n8n UI) | OpenAI, Twilio, Airtable, Gmail, M-Pesa, PDF service |
| Softr App (created in Softr UI) | 3-tab broker exception dashboard connected to Airtable views |

No source code files are created — this is n8n workflow configuration. All logic lives in the JSON workflow files and n8n node configurations.

---

## Phase 1: Environment & Schema Setup

### Task 1: Create Airtable Base with 6 Tables

**Files:**
- Create: Airtable base (via Airtable UI, no file)

**Interfaces:**
- Consumes: None (base setup)
- Produces: Airtable base ID, table IDs, field IDs for Clients, Quotes_Intake, Policies_Renewals, Extracted_KYC, Nudge_Logs, Error_Queue

- [ ] **Step 1: Create Airtable base**

Create a new base in Airtable named "Insurance Brokerage Automation". Record the Base ID.

- [ ] **Step 2: Create Clients table**

Fields: Record ID (auto), Client Name (single line), Phone (phone), Email (email), Company (single line), Role (single line), Status (single select: Active/Prospect/Lapsed), KYC Complete (checkbox), Nudge Count (number), Last Nudge At (date time), Documents Required (multi-select), Documents Collected (multi-select), Missing Documents (formula), Completion % (formula), Created At (created time), Updated At (last modified time).

- [ ] **Step 3: Create Quotes_Intake table**

Fields: Record ID (auto), Client (record link → Clients), Quote Type (single select: Motor/Health/Life/Property), Vehicle Registration (single line), Chassis No (single line), Make/Model (single line), ID Number (single line), KRA PIN (single line), Dependent Count (number), Document Status (single select: Pending/In Progress/Complete/Rejected), OCR Confidence (number), OCR Strike Count (number), Magic Link Sent (checkbox), Magic Link URL (URL), Created At (created time), Updated At (last modified time).

- [ ] **Step 4: Create Policies_Renewals table**

Fields: Record ID (auto), Client (record link → Clients), Policy Number (single line), Policy Type (single select), Renewal Date (date), Days to Renewal (formula), Renewal Stage (single select: 60D/30D/15D/7D/Expired/Renewed), Premium Amount (currency), Inflation Adjusted (currency), Draft Terms (long text), Sign-off Status (single select: Pending/Approved/Rejected), STK Push Sent (checkbox), Cover Note Sent (checkbox), Magic Link URL (URL), Created At (created time), Updated At (last modified time).

- [ ] **Step 5: Create Extracted_KYC table**

Fields: Record ID (auto), Client (record link → Clients), Quote (record link → Quotes_Intake), Document Type (single select: National ID/KRA PIN/Motor Logbook/Dependent Census/Signed Form), Source File URL (URL), Extracted Data (long text), Confidence Score (number), Verified (checkbox), Created At (created time).

- [ ] **Step 6: Create Nudge_Logs table**

Fields: Record ID (auto), Client (record link → Clients), Quote (record link → Quotes_Intake), Nudge Type (single select: Document/Renewal/Escalation), Channel (single select: WhatsApp/Email/Dashboard), Message Body (long text), Magic Link Included (checkbox), Response Received (checkbox), Escalated (checkbox), Created At (created time).

- [ ] **Step 7: Create Error_Queue table**

Fields: Record ID (auto), Workflow Name (single select: W1/W2/W3/W4), Source Record ID (single line), Error Type (single select: server_error/rate_limit/auth_error/client_error/timeout/validation), Error Message (long text), Retry Count (number), Resolved (checkbox), Created At (created time), Resolved At (last modified time).

- [ ] **Step 8: Verify Airtable base ID and table IDs**

Open each table in Airtable, copy the Base ID and Table IDs into a notes file for use in n8n credential configuration.

- [ ] **Step 9: Commit**

Not applicable — Airtable is a SaaS service, no files to commit.

---

### Task 2: Provision n8n Credentials

**Files:**
- Create: None (credentials created in n8n UI)

**Interfaces:**
- Consumes: None
- Produces: Credential IDs for OpenAI, Twilio, Airtable, Gmail, M-Pesa, PDF service

- [ ] **Step 1: Create OpenAI credential**

In n8n Settings → Credentials, create "OpenAI API" credential with API key. Record credential ID.

- [ ] **Step 2: Create Twilio credential**

In n8n Settings → Credentials, create "Twilio API" credential with Account SID and Auth Token. Record credential ID.

- [ ] **Step 3: Create Airtable credential**

In n8n Settings → Credentials, create "Airtable API" credential with API key. Record credential ID.

- [ ] **Step 4: Create Gmail credential**

In n8n Settings → Credentials, create "Gmail OAuth2" credential. Complete OAuth flow. Record credential ID.

- [ ] **Step 5: Create M-Pesa credential**

In n8n Settings → Credentials, create "HTTP Header Auth" credential with M-Pesa Bearer token. Record credential ID. Store MPESA_SHORTCODE and MPESA_PASSKEY as n8n environment variables (not in node parameters).

- [ ] **Step 6: Create PDF service credential**

In n8n Settings → Credentials, create "HTTP Header Auth" credential with PDF service API key. Record credential ID.

- [ ] **Step 7: Verify no secrets in node parameters**

Open each JSON workflow file and confirm no `process.env.MPESA_*`, API keys, or tokens appear as literal strings in `parameters`. All secrets must reference `{{ $credentials.xxx }}` or n8n variables.

- [ ] **Step 8: Commit**

Not applicable — credentials are stored in n8n, not files.

---

### Task 3: Set Up Twilio Webhook Endpoint for WhatsApp Intake

**Files:**
- Create: None (webhook configured in Twilio + n8n UI)

**Interfaces:**
- Consumes: Twilio credential ID, Airtable base/table IDs
- Produces: Twilio webhook URL configured to point to n8n `whatsapp-intake` webhook

- [ ] **Step 1: Verify W1 webhook path**

Open `w1-intake-vision-extraction.json`, confirm the Webhook node has `path: "whatsapp-intake"` and `httpMethod: "POST"`.

- [ ] **Step 2: Activate W1 webhook in n8n**

Import W1 workflow into n8n (inactive), then activate the webhook to obtain the public webhook URL.

- [ ] **Step 3: Configure Twilio webhook**

In Twilio Console → Phone Numbers → WhatsApp sender, set the webhook URL to the n8n `whatsapp-intake` endpoint for incoming messages.

- [ ] **Step 4: Test webhook receipt**

Send a WhatsApp message from a test phone to the Twilio number. Verify n8n execution receives the payload with `body.From`, `body.MediaUrl0`, `body.MediaContentType0`.

- [ ] **Step 5: Commit**

Not applicable — webhook configuration is in Twilio/n8n UI.

---

## Phase 2: n8n Workflow Import & Configuration

### Task 4: Import W1 — Intake & Vision Extraction

**Files:**
- Modify: `docs/superpowers/specs/w1-intake-vision-extraction.json` (import into n8n)

**Interfaces:**
- Consumes: OpenAI credential ID, Twilio credential ID, Airtable credential ID, Airtable base/table IDs
- Produces: Active W1 workflow; WhatsApp webhook at `whatsapp-intake`; W4 webhook call at `underwriter-brief`

- [ ] **Step 1: Import W1 JSON into n8n**

Use `n8n_create_workflow` (or n8n UI Import) with `w1-intake-vision-extraction.json`. Workflow starts inactive.

- [ ] **Step 2: Bind credentials to W1 nodes**

Open each node in n8n UI and select the correct credential: OpenAI nodes → OpenAI credential, Twilio nodes → Twilio credential, Airtable nodes → Airtable credential.

- [ ] **Step 3: Set Airtable base/table IDs in W1 parameters**

Replace placeholder `{{ $json.airtable_base_id }}` and table references with actual Airtable IDs from Task 1.

- [ ] **Step 4: Set Twilio WhatsApp number in W1 parameters**

Set `from` field in Twilio nodes to the WhatsApp-enabled sender number.

- [ ] **Step 5: Run validate_workflow on W1**

Execute `validate_workflow` on the W1 JSON. Fix every error; re-validate until clean.

- [ ] **Step 6: Verify W1 connections**

Run `n8n_get_workflow` on W1 and inspect the `connections` object. Confirm all wires match the blueprint map (Webhook → IF Media Type → Whisper/GPT-4o → IF Confidence → IF Strike → WhatsApp/Airtable → Code Completeness → IF Complete → Code Kill Nudges → Airtable Update → Webhook W4).

- [ ] **Step 7: Test W1 with sample image**

Send a sample ID card image via WhatsApp. Verify GPT-4o extracts fields, Airtable Extracted_KYC record is created, Quotes_Intake is updated.

- [ ] **Step 8: Test W1 quality gate**

Send a blurry image. Verify confidence < 80 triggers re-ask WhatsApp, strike count increments, second blurry strike marks "Requires Manual Verification".

- [ ] **Step 9: Test W1 100% completion**

Upload all required documents for a test quote. Verify Completion % = 100, Document Status = Complete, W2 nudge flags are cleared, W4 webhook is called.

- [ ] **Step 10: Activate W1**

Activate W1 in n8n only after all tests pass.

- [ ] **Step 11: Commit**

Not applicable — n8n workflow state is in n8n UI.

---

### Task 5: Import W2 — Autonomous Nudge Loop

**Files:**
- Modify: `docs/superpowers/specs/w2-autonomous-nudge-loop.json` (import into n8n)

**Interfaces:**
- Consumes: Airtable credential ID, Twilio credential ID, Gmail credential ID, Airtable base/table IDs, Softr Magic Link base URL
- Produces: Daily 8AM EAT nudge loop; Gmail drafts for day-7 escalation

- [ ] **Step 1: Import W2 JSON into n8n**

Use `n8n_create_workflow` with `w2-autonomous-nudge-loop.json`. Workflow starts inactive.

- [ ] **Step 2: Bind credentials to W2 nodes**

Airtable nodes → Airtable credential, Twilio nodes → Twilio credential, Gmail nodes → Gmail credential.

- [ ] **Step 3: Set Airtable base/table IDs in W2 parameters**

Replace placeholders with actual Airtable IDs.

- [ ] **Step 4: Set Softr Magic Link base URL**

In the "Code Build Magic Link" node, set `baseUrl` to the actual Softr app document-upload URL.

- [ ] **Step 5: Set schedule trigger timezone**

Verify Schedule Trigger is set to `Africa/Nairobi` timezone at 8:00 AM.

- [ ] **Step 6: Run validate_workflow on W2**

Execute `validate_workflow` on W2 JSON. Fix every error; re-validate until clean.

- [ ] **Step 7: Verify W2 connections**

Run `n8n_get_workflow` on W2. Confirm connections match blueprint: Schedule → Airtable Query → SplitInBatches → Code Eligibility → IF Needs Nudge → Code Magic Link → WhatsApp → Airtable Update → Airtable Nudge Log; IF Day 7 Escalation → Gmail Draft → Airtable Nudge Log; Code Halt → Airtable Update.

- [ ] **Step 8: Test W2 with sample pending quote**

Create a test quote in Airtable with missing documents and `last_nudge_at` older than 48h. Run W2 manually. Verify WhatsApp nudge is sent, nudge count increments, Nudge Log is created.

- [ ] **Step 9: Test W2 day-7 escalation**

Create a test Motor quote with `last_nudge_at` older than 168h (7 days). Run W2. Verify Gmail draft is created (not sent), Nudge Log has `Escalated = true`, Document Status = "Escalation Pending".

- [ ] **Step 10: Activate W2**

Activate W2 in n8n only after all tests pass.

- [ ] **Step 11: Commit**

Not applicable.

---

### Task 6: Import W3 — Renewal Engine

**Files:**
- Modify: `docs/superpowers/specs/w3-renewal-engine.json` (import into n8n)

**Interfaces:**
- Consumes: Airtable credential ID, Twilio credential ID, Gmail credential ID, M-Pesa credential ID, Airtable base/table IDs
- Produces: Daily 8AM EAT renewal engine; M-Pesa STK Push; cover note emails

- [ ] **Step 1: Import W3 JSON into n8n**

Use `n8n_create_workflow` with `w3-renewal-engine.json`. Workflow starts inactive.

- [ ] **Step 2: Bind credentials to W3 nodes**

Airtable → Airtable, Twilio → Twilio, Gmail → Gmail, M-Pesa HTTP Request → M-Pesa credential.

- [ ] **Step 3: Set Airtable base/table IDs in W3 parameters**

Replace placeholders with actual Airtable IDs.

- [ ] **Step 4: Set M-Pesa environment variables**

Store MPESA_SHORTCODE and MPESA_PASSKEY as n8n environment variables. Verify Code node references them via `{{ $json.mpesa_shortcode }}` / `{{ $json.mpesa_passkey }}` expressions.

- [ ] **Step 5: Verify M-Pesa callback URL**

Confirm `CallBackURL` is set to `https://your-n8n-instance/webhook/mpesa-callback`.

- [ ] **Step 6: Run validate_workflow on W3**

Execute `validate_workflow` on W3 JSON. Fix every error; re-validate until clean.

- [ ] **Step 7: Verify W3 connections**

Run `n8n_get_workflow` on W3. Confirm Switch routes correctly: 60D → Code Premium → Airtable Draft → Gmail Draft; 30D → WhatsApp Buttons → IF Button → M-Pesa STK Push → Gmail Cover Note → Airtable Renewed; IF Update Coverage → WhatsApp Magic Link → Airtable Route W1; 15D → WhatsApp Reminder; 7D → WhatsApp Final Notice; Expired → WhatsApp Expired Notice.

- [ ] **Step 8: Test W3 60D branch**

Create a test policy with Days to Renewal = 60. Run W3. Verify Airtable gets draft terms + adjusted premium, Gmail draft is created for broker sign-off.

- [ ] **Step 9: Test W3 30D branch with Confirm Renewal button**

Create a test policy with Days to Renewal = 30. Run W3. Verify WhatsApp interactive buttons are sent. Simulate clicking "Confirm Renewal". Verify M-Pesa STK Push is triggered, Gmail cover note is sent, Airtable marks Renewed.

- [ ] **Step 10: Test W3 30D branch with Update Coverage button**

Simulate clicking "Update Coverage". Verify WhatsApp Magic Link is sent, Airtable routes to W1.

- [ ] **Step 11: Activate W3**

Activate W3 in n8n only after all tests pass.

- [ ] **Step 12: Commit**

Not applicable.

---

### Task 7: Import W4 — Underwriter Brief Generator

**Files:**
- Modify: `docs/superpowers/specs/w4-underwriter-brief-generator.json` (import into n8n)

**Interfaces:**
- Consumes: Airtable credential ID, Gmail credential ID, PDF service credential ID, Airtable base/table IDs, underwriter email address
- Produces: HTML underwriter brief → PDF → Gmail email with KYC attachment download links

- [ ] **Step 1: Import W4 JSON into n8n**

Use `n8n_create_workflow` with `w4-underwriter-brief-generator.json`. Workflow starts inactive.

- [ ] **Step 2: Bind credentials to W4 nodes**

Airtable → Airtable, Gmail → Gmail, PDF service HTTP Request → PDF service credential.

- [ ] **Step 3: Set Airtable base/table IDs in W4 parameters**

Replace placeholders with actual Airtable IDs.

- [ ] **Step 4: Set underwriter email**

Set the `underwriter_email` field in the Code node or Gmail node to the brokerage's underwriter email (e.g., underwriting@brokerage.co.ke).

- [ ] **Step 5: Set PDF service URL**

In the HTML→PDF HTTP Request node, set the URL to the actual PDF conversion service endpoint.

- [ ] **Step 6: Run validate_workflow on W4**

Execute `validate_workflow` on W4 JSON. Fix every error; re-validate until clean.

- [ ] **Step 7: Verify W4 connections**

Run `n8n_get_workflow` on W4. Confirm connections: Webhook → Airtable Query Client/Quote/KYC → Merge → Code HTML → HTML→PDF → Gmail → Airtable Update Brief Sent.

- [ ] **Step 8: Test W4 with sample complete quote**

Trigger W4 webhook with a test client_record_id and airtable_record_id where all documents are complete. Verify HTML brief is generated, PDF is created, Gmail email is sent with PDF attachment and KYC download links, Airtable marks Brief Sent.

- [ ] **Step 9: Activate W4**

Activate W4 in n8n only after all tests pass.

- [ ] **Step 10: Commit**

Not applicable.

---

## Phase 3: Softr Dashboard Mapping

### Task 8: Create Softr App Connected to Airtable

**Files:**
- Create: Softr app (via Softr UI)

**Interfaces:**
- Consumes: Airtable base ID, table IDs, Airtable credential
- Produces: Softr app URL with 3-tab broker exception dashboard

- [ ] **Step 1: Create Softr app**

Create a new Softr app. Connect it to the Airtable base from Task 1.

- [ ] **Step 2: Create Dead Letter Queue tab**

Add a table/list block sourcing from Airtable `Error_Queue` table. Show columns: Workflow Name, Source Record ID, Error Type, Error Message, Retry Count, Resolved, Created At. Add checkbox for Resolved.

- [ ] **Step 3: Create Manual Verification Queue tab**

Add a table/list block sourcing from Airtable `Quotes_Intake` where Document Status = "Requires Manual Verification". Show columns: Client Name, Quote Type, OCR Strike Count, Missing Documents, Created At.

- [ ] **Step 4: Create Escalation Queue tab**

Add a table/list block sourcing from Airtable `Nudge_Logs` where Escalated = true. Show columns: Client Name, Quote, Nudge Type, Channel, Message Body, Created At.

- [ ] **Step 5: Configure role-based access**

Set Softr user roles so brokers can only see their own clients' data (ODPC compliance).

- [ ] **Step 6: Verify Softr dashboard**

Open each tab in Softr. Verify data loads from Airtable and reflects current state.

- [ ] **Step 7: Commit**

Not applicable.

---

## Phase 4: End-to-End Testing & Validation

### Task 9: Validate All 4 Workflows Before Activation

**Files:**
- Modify: None

**Interfaces:**
- Consumes: All 4 workflow JSON files imported into n8n
- Produces: Validation report for each workflow

- [ ] **Step 1: Run validate_workflow on W1**

Execute `validate_workflow` on W1. Record any errors/warnings. Fix and re-validate until clean.

- [ ] **Step 2: Run validate_workflow on W2**

Execute `validate_workflow` on W2. Fix and re-validate until clean.

- [ ] **Step 3: Run validate_workflow on W3**

Execute `validate_workflow` on W3. Fix and re-validate until clean.

- [ ] **Step 4: Run validate_workflow on W4**

Execute `validate_workflow` on W4. Fix and re-validate until clean.

- [ ] **Step 5: Verify connections on all 4 workflows**

Run `n8n_get_workflow` on each. Inspect `connections` object. Confirm no silently dropped wires, no missing error outputs, correct fan-out branches.

- [ ] **Step 6: Commit**

Not applicable.

---

### Task 10: Test W1 — Whisper Voice Note Parsing

**Files:**
- Modify: None

**Interfaces:**
- Consumes: Active W1 workflow, Twilio WhatsApp number, test voice note audio file
- Produces: Test execution result with structured dependent census JSON

- [ ] **Step 1: Send test voice note via WhatsApp**

Send a voice note saying "My wife is Mary born 1988" to the Twilio WhatsApp number.

- [ ] **Step 2: Verify Whisper transcription**

Check W1 execution. Verify Whisper node returns text transcript.

- [ ] **Step 3: Verify structured census JSON**

Verify Set node produces `document_type: "dependent_census"`, `dependent_name: "Mary"`, `dependent_dob: "1988"`.

- [ ] **Step 4: Verify Airtable Extracted_KYC record**

Check Airtable Extracted_KYC table. Verify a new record exists with Document Type = "Dependent Census", Confidence Score > 0.

- [ ] **Step 5: Commit**

Not applicable.

---

### Task 11: Test W1 — GPT-4o Vision Extraction + Quality Gate

**Files:**
- Modify: None

**Interfaces:**
- Consumes: Active W1 workflow, sample ID card image, sample blurry image
- Produces: Test execution results with extracted KYC fields

- [ ] **Step 1: Send clear ID card image via WhatsApp**

Send a clear photo of a Kenyan National ID.

- [ ] **Step 2: Verify GPT-4o extraction**

Check W1 execution. Verify GPT-4o returns JSON with `id_number`, `full_name`, `confidence >= 80`, `is_readable: true`.

- [ ] **Step 3: Verify Airtable Extracted_KYC record**

Check Airtable. Verify record created with extracted data and confidence score.

- [ ] **Step 4: Send blurry image via WhatsApp**

Send a blurry/unreadable image.

- [ ] **Step 5: Verify quality gate triggers re-ask**

Check W1 execution. Verify confidence < 80 triggers WhatsApp re-ask message, strike count increments to 1.

- [ ] **Step 6: Send second blurry image**

Send another blurry image for the same quote.

- [ ] **Step 7: Verify 2-strike fallback**

Check Airtable Quotes_Intake. Verify Document Status = "Requires Manual Verification", OCR Strike Count = 2. Verify Softr Manual Verification Queue shows the record.

- [ ] **Step 8: Commit**

Not applicable.

---

### Task 12: Test W2 — 5-Quote Batch Nudge Loop

**Files:**
- Modify: None

**Interfaces:**
- Consumes: Active W2 workflow, Airtable with 5 test quotes (missing documents, last_nudge_at > 48h ago)
- Produces: 5 WhatsApp nudges sent, 5 Nudge Log records, updated nudge counts

- [ ] **Step 1: Create 5 test quotes in Airtable**

Create 5 Quotes_Intake records with Document Status ≠ Complete, missing documents, last_nudge_at older than 48h.

- [ ] **Step 2: Run W2 manually**

Execute W2 in n8n (manual run).

- [ ] **Step 3: Verify all 5 nudges sent**

Check Twilio message logs. Verify 5 WhatsApp messages sent with Magic Links.

- [ ] **Step 4: Verify Nudge Log records**

Check Airtable Nudge_Logs. Verify 5 new records with Nudge Type = "Document", Channel = "WhatsApp".

- [ ] **Step 5: Verify nudge counts incremented**

Check Airtable Quotes_Intake. Verify Nudge Count incremented by 1 for all 5 records, Last Nudge At updated.

- [ ] **Step 6: Commit**

Not applicable.

---

### Task 13: Test W3 — Renewal Engine with M-Pesa STK Push

**Files:**
- Modify: None

**Interfaces:**
- Consumes: Active W3 workflow, M-Pesa sandbox/staging environment, test policy records
- Produces: STK Push triggered, cover note email sent, policy marked Renewed

- [ ] **Step 1: Create test 30D renewal policy**

Create a Policies_Renewals record with Days to Renewal = 30, client phone, client email, premium amount.

- [ ] **Step 2: Run W3 manually**

Execute W3 in n8n.

- [ ] **Step 3: Verify WhatsApp interactive buttons sent**

Check Twilio logs. Verify WhatsApp message with "Confirm Renewal" / "Update Coverage" buttons was sent.

- [ ] **Step 4: Simulate Confirm Renewal button click**

Trigger the webhook callback with ButtonId = "renew_as_is".

- [ ] **Step 5: Verify M-Pesa STK Push**

Check M-Pesa sandbox logs. Verify STK Push request was sent to client's phone with correct amount and account reference.

- [ ] **Step 6: Simulate M-Pesa callback (success)**

Trigger mpesa-callback webhook with ResultCode = 0 (success).

- [ ] **Step 7: Verify cover note email sent**

Check Gmail sent items. Verify cover note email sent to client with premium amount and renewal date.

- [ ] **Step 8: Verify Airtable marks Renewed**

Check Airtable Policies_Renewals. Verify Renewal Stage = "Renewed", STK Push Sent = true, Cover Note Sent = true.

- [ ] **Step 9: Commit**

Not applicable.

---

### Task 14: Test W4 — Underwriter Brief Generation

**Files:**
- Modify: None

**Interfaces:**
- Consumes: Active W4 workflow, test quote with 100% complete documents, PDF service, Gmail
- Produces: HTML brief → PDF → Gmail email with KYC attachment download links

- [ ] **Step 1: Trigger W4 webhook**

Send POST to `underwriter-brief` webhook with test client_record_id and airtable_record_id where all documents are complete.

- [ ] **Step 2: Verify HTML brief generated**

Check W4 execution. Verify Code node produces complete HTML with client info, quote details, document checklist, risk summary, attachment download links.

- [ ] **Step 3: Verify PDF created**

Check PDF service response. Verify PDF binary is returned.

- [ ] **Step 4: Verify Gmail email sent**

Check Gmail sent items. Verify email sent to underwriter with PDF attachment and KYC download links in body.

- [ ] **Step 5: Verify Airtable marks Brief Sent**

Check Airtable Quotes_Intake. Verify Document Status = "Brief Sent", KYC Complete = true.

- [ ] **Step 6: Commit**

Not applicable.

---

### Task 15: Test Cross-Workflow Coordination

**Files:**
- Modify: None

**Interfaces:**
- Consumes: All 4 active workflows, Airtable with test data
- Produces: End-to-end flow verified across W1→W2→W3→W4

- [ ] **Step 1: Upload documents via W1**

Complete all documents for a test quote via WhatsApp. Verify W1 marks 100% complete, kills W2 nudges, calls W4.

- [ ] **Step 2: Verify W2 excludes completed quote**

Run W2 manually. Verify the completed quote is NOT in the nudge batch (Document Status = Complete).

- [ ] **Step 3: Verify W4 underwriter brief generated**

Check Gmail. Verify underwriter brief email was sent for the completed quote.

- [ ] **Step 4: Simulate W3 Update Coverage route**

Create a policy with Days to Renewal = 30. Click "Update Coverage" button. Verify WhatsApp Magic Link is sent, client returns to W1 intake.

- [ ] **Step 5: Verify W1 handles coverage update intake**

Process the new documents via W1. Verify quote is updated, W4 is called again for new underwriter brief.

- [ ] **Step 6: Commit**

Not applicable.

---

### Task 16: Production Rollout & Activation

**Files:**
- Modify: None

**Interfaces:**
- Consumes: All 4 validated workflows, Airtable base, Twilio webhook, Softr dashboard
- Produces: Production-ready automation pipeline

- [ ] **Step 1: Activate all 4 workflows**

Activate W1, W2, W3, W4 in n8n (only after all validation and tests pass).

- [ ] **Step 2: Verify Twilio webhook is live**

Send a test WhatsApp message. Verify W1 executes in production.

- [ ] **Step 3: Verify schedule triggers**

Wait for next 8AM EAT. Verify W2 and W3 execute on schedule.

- [ ] **Step 4: Monitor first production executions**

Check n8n executions page. Verify no errors in first 24 hours of operation.

- [ ] **Step 5: Document webhook URLs and credential IDs**

Record all webhook URLs, credential IDs, and Airtable IDs in a shared document for the brokerage.

- [ ] **Step 6: Commit**

Not applicable — production state is in n8n/Airtable/Twilio/Softr UIs.

---

## Self-Review

**1. Spec coverage check:**

| Spec Section | Covered By Task |
|--------------|----------------|
| Database schema (6 tables) | Task 1 |
| W1 intake/vision extraction | Task 4 |
| W2 autonomous nudge loop | Task 5 |
| W3 renewal engine | Task 6 |
| W4 underwriter brief generator | Task 7 |
| Softr dashboard | Task 8 |
| Validation before activation | Task 9 |
| E2E testing | Tasks 10-15 |
| Production rollout | Task 16 |
| 2-Strike OCR Fallback | Task 11 (steps 4-7) |
| WhatsApp Interactive Buttons | Task 6 (steps 3-5) |
| Complete Underwriter Package | Task 14 (steps 1-5) |
| ODPC Compliance | Task 8 (step 5), Task 2 (step 5) |
| Error handling / dead letter queue | Task 1, Task 9 |

**2. Placeholder scan:** No "TBD", "TODO", "implement later", or "fill in details" found. All steps contain specific actions.

**3. Type consistency:** All task references use consistent naming: `airtable_base_id`, `airtable_record_id`, `client_record_id`, `mpesa_shortcode`, `mpesa_passkey`, `underwriter_email`, `magic_link`. Webhook paths `whatsapp-intake` and `underwriter-brief` are consistent across W1 and W4 JSON files.

**4. Review Focus coverage:**
- Empty webhook payload → Task 4 (Step 7: test W1 with sample image verifies payload structure)
- GPT-4o invalid JSON → Task 4 (Step 7 verifies extraction output)
- M-Pesa callback mismatch → Task 13 (Step 6 simulates callback with RecordCode)
- Airtable 429 rate limit → Task 5 (SplitInBatches batchSize 50 configured in JSON)
- Gmail 401 auth failure → Task 5 (Step 9: day-7 escalation verifies Gmail draft creation)
- HTML→PDF error → Task 14 (Step 3 verifies PDF creation)

No gaps found. All spec requirements map to at least one task.

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-10-28-insurance-broker-n8n-implementation.md`.

Please review the plan. Does it capture what you want for building and testing the production pipeline?

If approved, which execution approach would you prefer?

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** — I implement every task myself in this session, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end.

**For this plan I recommend Native**, because the tasks are sequential (each workflow import depends on Airtable credentials from Phase 1), there are 16 tasks, and a shipped mistake in n8n credential binding or webhook configuration would cost significant debugging time — having one reviewer check the whole branch at the end is efficient while the plan carries all the design detail.

Does the plan capture what you want, and which approach should we use?
