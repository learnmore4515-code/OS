# Workflow Blueprint Map — Insurance Brokerage n8n Architecture

**Date:** 2026-10-28  
**Stack:** Airtable · Twilio · OpenAI GPT-4o + Whisper · Softr · M-Pesa · Gmail  
**All cross-workflow coordination via Airtable record IDs (no n8n static data)**

---

## W1 — Intake & Vision Extraction (WhatsApp Webhook Trigger)

```
┌─────────────────────────────────────────────────────────────────────┐
│  TRIGGER: WhatsApp Webhook (Twilio) — incoming media                │
│  • Images · PDFs · Voice notes                                      │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  IF: Media Type                                                     │
│  ├── Voice ──────────────► Whisper (OpenAI) ──► Set (JSON census)  │
│  │                                                        │          │
│  │                                                        ▼          ▼
│  │                                              ┌───────────────┐  │
│  │                                              │ Update Airtable │  │
│  │                                              │ (Extracted_KYC) │  │
│  │                                              └───────┬────────┘  │
│  │                                                      │            │
│  Image/PDF ───► GPT-4o Vision (strict JSON schema)      │            │
│                              │                          │            │
│                              ▼                          │            │
│                    ┌───────────────────┐                 │            │
│                    │ IF: confidence < 80 │◄──────────────┘            │
│                    └─────────┬──────────┘                             │
│                              │                                         │
│              ┌───────────────┴───────────────┐                         │
│              │                               │                         │
│         YES │                               │ NO                      │
│              ▼                               ▼                         │
│    ┌─────────────────┐             ┌──────────────────┐               │
│    │ IF: strike < 2? │────────────►│ Update Airtable  │               │
│    └────────┬────────┘             │ (confidence +    │               │
│             │                      │ extracted data)  │               │
│    YES │   │ NO                   └─────────┬──────────┘               │
│             ▼                              │                           │
│    ┌─────────────────┐                      │                           │
│    │ Re-ask WhatsApp │                      │                           │
│    │ (clearer photo) │                      │                           │
│    │ + increment     │                      │                           │
│    │   strike count  │                      │                           │
│    └────────┬────────┘                      │                           │
│             │                               │                           │
│             └───────────────────────────────┘                           │
│                                                                         │
└──────────────┬──────────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  IF: 100% documents complete?                                       │
│  ├── YES ──► Clear missing flags ──► Kill W2 nudges ──► Call W4    │
│  │              (webhook)         (underwriter brief)               │
│  │                                                                   │
│  └── NO ───► End (await next document upload)                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Key nodes:** Webhook (Twilio) · IF (media type) · Whisper (OpenAI) · GPT-4o Vision (OpenAI) · IF (confidence) · IF (strike count) · WhatsApp Message (Twilio) · Airtable Update · IF (complete) · Webhook (call W4)

**Enhancement applied:** 2-Strike OCR Fallback — after 2 blurry/unreadable strikes, Airtable status → "Requires Manual Verification", broker alerted in Softr dashboard, no further automated re-ask.

---

## W2 — Autonomous Nudge Loop (Schedule Trigger, 9:00 AM EAT)

```
┌─────────────────────────────────────────────────────────────────────┐
│  TRIGGER: Schedule Trigger — daily 9:00 AM EAT (Nairobi)            │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Airtable Query — Quotes_Intake where Document Status ≠ Complete    │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  SplitInBatches — batchSize: 50                                     │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Code — Nudge eligibility filter                                    │
│  (last_nudge > 48h OR never nudged, not complete, missing docs)     │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  IF: needs nudge?                                                   │
│  ├── YES ──► Code — Build Magic Link (Softr pre-filled record ID)   │
│  │              │                                                   │
│  │              ▼                                                   │
│  │     ┌──────────────────┐                                        │
│  │     │ WhatsApp Message │ (Twilio — Magic Link + nudge text)     │
│  │     └────────┬─────────┘                                        │
│  │              │                                                   │
│  │              ▼                                                   │
│  │     ┌──────────────────┐                                        │
│  │     │ Airtable Update  │ (increment nudge count, last_nudge_at) │
│  │     └────────┬─────────┘                                        │
│  │              │                                                   │
│  │              ▼                                                   │
│  │     ┌──────────────────┐                                        │
│  │     │ Nudge Logs       │ (create record)                        │
│  │     └──────────────────┘                                        │
│  │                                                                   │
│  └── NO ───► IF: corporate quote AND day 7 without response?       │
│              │                                                       │
│              ├─ YES ──► Halt bot messages ──► Gmail Draft           │
│              │              (personalized to HR/CEO decision-maker)  │
│              │              │                                       │
│              │              ▼                                       │
│              │     ┌──────────────────┐                            │
│              │     │ Nudge Logs       │ (escalation flag = true)   │
│              │     └──────────────────┘                            │
│              │                                                       │
│              └── NO ───► End                                        │
└─────────────────────────────────────────────────────────────────────┘
```

**Key nodes:** Schedule Trigger · Airtable Query · SplitInBatches · Code (eligibility) · Code (Magic Link) · WhatsApp Message (Twilio) · Airtable Update · Nudge Logs (Airtable) · Gmail (draft)

**Enhancement applied:** Day-7 executive escalation — corporate quotes that reach day 7 without client response halt bot messages and generate a personalized Gmail draft to the decision-maker (HR/CEO).

---

## W3 — Renewal Engine (Schedule Trigger, 8:00 AM EAT)

```
┌─────────────────────────────────────────────────────────────────────┐
│  TRIGGER: Schedule Trigger — daily 8:00 AM EAT (Nairobi)            │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Airtable Query — Policies_Renewals: Days to Renewal ≤ 60           │
│  AND NOT Renewed                                                    │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Switch — Days to Renewal bucket                                    │
│  ├── 60D ──► Code — Inflation-adjusted premium calculation          │
│  │              │                                                   │
│  │              ▼                                                   │
│  │     ┌──────────────────┐                                        │
│  │     │ Airtable Update  │ (draft terms + premium)                │
│  │     └────────┬─────────┘                                        │
│  │              │                                                   │
│  │              ▼                                                   │
│  │     ┌──────────────────┐                                        │
│  │     │ Gmail Draft      │ (broker sign-off request)              │
│  │     └──────────────────┘                                        │
│  │                                                                   │
│  ├── 30D ──► WhatsApp — Interactive Quick Reply Buttons             │
│  │              [Confirm Renewal] [Update Coverage]                 │
│  │              │               │                                   │
│  │              │               │                                   │
│  │       Confirm│               │Update                             │
│  │       Renewal│               │Coverage                           │
│  │              ▼               ▼                                   │
│  │   ┌──────────────┐   ┌──────────────┐                          │
│  │   │ M-Pesa STK   │   │ WhatsApp     │                          │
│  │   │ Push (KES)   │   │ Magic Link   │                          │
│  │   │              │   │ (to W1)      │                          │
│  │   └──────┬───────┘   └──────┬───────┘                          │
│  │          │                  │                                   │
│  │          ▼                  ▼                                   │
│  │   ┌──────────────┐   ┌──────────────┐                          │
│  │   │ Gmail —      │   │ Airtable     │                          │
│  │   │ Cover Note   │   │ Update       │                          │
│  │   │ (instant)    │   │ (route W1)   │                          │
│  │   └──────┬───────┘   └──────────────┘                          │
│  │          │                                                     │
│  │          ▼                                                     │
│  │   ┌──────────────┐                                            │
│  │   │ Airtable     │                                            │
│  │   │ Update       │                                            │
│  │   │ (Renewed)    │                                            │
│  │   └──────────────┘                                            │
│  │                                                                   │
│  ├── 15D ──► WhatsApp — Renewal reminder + Magic Link              │
│  │                                                                   │
│  ├── 7D ──► WhatsApp — Final renewal notice + M-Pesa STK Push      │
│  │                                                                   │
│  └── Expired ──► WhatsApp — Lapsed policy + reinstatement link      │
└─────────────────────────────────────────────────────────────────────┘
```

**Key nodes:** Schedule Trigger · Airtable Query · Switch · Code (premium calc) · Airtable Update · Gmail Draft · WhatsApp Message (Twilio, interactive buttons) · M-Pesa STK Push (HTTP Request) · Nudge Logs

**Enhancement applied:** WhatsApp Interactive Quick Reply buttons ('Confirm Renewal' vs 'Update Coverage') instead of plain text '1' or '2' replies.

---

## W4 — Underwriter Brief Generator (Webhook from W1)

```
┌─────────────────────────────────────────────────────────────────────┐
│  TRIGGER: Webhook — called by W1 when documents reach 100% complete │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Airtable Query — Extracted_KYC (client_id = trigger client)        │
│  Airtable Query — Quotes_Intake (client_id = trigger client)        │
│  Airtable Query — Clients (record_id = trigger client)              │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Merge — combine KYC + quote + client data                          │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Code — Build underwriter brief HTML                                │
│  (client details, quote details, dependents, document checklist,   │
│   risk summary, attachment download links)                          │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  HTML → PDF (n8n or external service)                               │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Gmail — Send PDF + original attachment download links              │
│  to underwriter (Jubilee / Britam / APA / CIC)                      │
└──────────────┬──────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Airtable Update — brief_sent = true                                │
└─────────────────────────────────────────────────────────────────────┘
```

**Key nodes:** Webhook (from W1) · Airtable Query ×3 · Merge · Code (HTML builder) · HTML→PDF · Gmail · Airtable Update

**Enhancement applied:** Complete Underwriter Package — summary PDF + direct download links to all original extracted KYC attachments (IDs, Logbooks, PINs) bundled inside the underwriter email.

---

## Cross-Workflow Coordination Summary

| From → To | Mechanism | Data Shared |
|-----------|-----------|-------------|
| W1 → W2 | Airtable query filter | Document Status ≠ Complete excludes 100% records |
| W1 → W4 | Webhook call | Client record ID triggers brief generation |
| W3 → W1 | WhatsApp Magic Link | Client routes to W1 intake for coverage update |
| W2 → W2 | Airtable state | last_nudge_at, nudge_count persist between runs |

---

## Node Count Summary

| Workflow | Approx. Nodes | Complexity |
|----------|--------------|------------|
| W1 Intake & Vision Extraction | 12 | Complex (AI + vision + quality gate) |
| W2 Autonomous Nudge Loop | 10 | Medium (schedule + branching) |
| W3 Renewal Engine | 14 | Complex (switch + M-Pesa + buttons) |
| W4 Underwriter Brief Generator | 8 | Medium (merge + PDF + email) |
