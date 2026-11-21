# Double-Loop Tracker

Insurance deal tracking for the **double-loop workflow**: Client → Broker → Underwriter → Client

**Personal automation product** — built to sell/offer to brokers as a done-for-you automation service. Not a SaaS you log into; it's a tool you deploy per broker client.

## The Problem (Broker's Pain)

Brokers lose **a week per deal** chasing documents between clients and underwriters:
- Client doesn't send docs → Broker chases client
- Underwriter needs docs → Broker chases underwriter
- Zero visibility for any party
- All manual, all email/phone, all slow

## The Solution (What You Deliver)

A three-party workspace you deploy for each broker:
1. **Client** uploads docs via magic link (no account needed)
2. **Broker** sees Kanban dashboard, nudges both sides with one click
3. **Underwriter** views submission pack, requests missing items, updates status
4. **Everyone** sees real-time status — no more "did you get my email?"

## Quick Start (Per Broker Deployment)

### 1. Set up Supabase (per broker client)
```bash
# Create project at supabase.com
# Run the migration in supabase/migrations/001_initial_schema.sql
# Enable Email auth with magic links
# Create storage bucket: deal-documents (private)
```

### 2. Configure Environment
```bash
cd apps/web
cp .env.example .env.local
# Fill in broker's Supabase credentials
```

### 3. Deploy to Vercel
```bash
# Push to GitHub → Connect to Vercel → Add env vars → Deploy
# Run Supabase migration on production
```

Broker gets their own URL, magic-link sign-in, and you manage the instance.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router) + React 18 + Tailwind CSS |
| Backend | Next.js API Routes + Supabase (Postgres + Auth + Storage + Realtime) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Auth | Supabase Auth (magic links, RLS) |
| File Upload | Supabase Storage (50MB limit) |
| Email | Resend (optional, for nudges) |
| Billing | Stripe (optional, for pilot) |

## Project Structure

```
double-loop-tracker/
├── apps/
│   └── web/                    # Next.js application
│       ├── src/
│       │   ├── app/            # App Router pages
│       │   │   ├── (dashboard)/    # Broker dashboard (auth required)
│       │   │   ├── auth/           # Sign in, callback
│       │   │   ├── portal/         # Client/Underwriter portal (token auth)
│       │   │   └── api/            # API routes
│       │   ├── components/     # React components
│       │   │   ├── kanban/         # Kanban board + columns + cards
│       │   │   ├── deals/          # Deal modal, document upload, nudges
│       │   │   └── auth/           # User button, sign out
│       │   ├── lib/            # Utilities
│       │   │   ├── supabase/       # Client & server Supabase
│       │   │   ├── api/            # Server-side API helpers
│       │   │   ├── types.ts        # TypeScript types
│       │   │   └── utils.ts        # Formatters, helpers
│       │   └── middleware.ts   # Auth + portal token middleware
│       └── package.json
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # Complete schema with RLS
└── README.md
```

## Key Features (MVP)

### Broker Dashboard
- Kanban board: Draft → Requested → Received → With Underwriter → Approved/Referred/Declined → Closed
- Drag-drop status changes (optimistic UI + realtime sync)
- Deal detail modal: parties, dates, financials, notes, documents, nudges, audit trail
- One-click nudges to client or underwriter (email + in-app)
- Document management with categories

### Client Portal (Magic Link)
- Secure token-based access (30-day expiry)
- View deal status, key dates, parties
- Upload documents (drag-drop, multi-file)
- See broker nudges, respond in-app

### Underwriter Portal (Magic Link)
- Same as client portal but read-only for correspondence
- View submission pack + supporting docs
- Request missing documents
- Update status: Approved / Referred / Declined

### Data Model
- **Firms** (multi-tenant root)
- **Profiles** (extends auth.users, role: client/broker/underwriter)
- **Deals** (central workflow object with status, dates, financials)
- **Deal Parties** (flexible many-to-many for additional contacts)
- **Documents** (categorized, versioned, extracted data)
- **Nudges** (audit trail of follow-ups with delivery tracking)
- **Status History** (immutable audit log)
- **Portal Links** (magic tokens for client/underwriter access)

## Security

- **Row Level Security (RLS)** on all tables
- Brokers: full CRUD on their firm's deals
- Clients: upload docs, view their deal's data
- Underwriters: view submission docs, update status
- Portal tokens: time-limited, single-use per role
- File storage: isolated by deal ID with RLS

## Automation Service Pricing

| Tier | Price | What You Deliver |
|------|-------|------------------|
| Pilot | $300/mo per broker | Deployed instance, setup, 30-day support |
| Growth | $500/mo per broker | + Renewal module, priority fixes |
| Scale | Custom | White-label, multi-broker firm, SLA |

**Your model:** One deployed instance per broker client. You handle infra; they use the tool.

## Development

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build
npm run build

# Production start
npm start
```

## Deployment (Per Broker)

1. **Template repo** — keep this as your master
2. **Per broker:** Fork/clone → New Supabase project → New Vercel project
3. Each broker gets isolated data, own auth, own URL
4. You manage updates via PRs to template, deploy to each

## Next Steps (Post-MVP)

- [ ] OCR/extraction on document upload (policy numbers, sums insured)
- [ ] Renewal calendar with 90/60/30 day auto-nudge chains
- [ ] WhatsApp integration for nudges
- [ ] PDF pack generation for underwriter submission
- [ ] Stripe billing + pilot onboarding flow
- [ ] Audit trail export (CSV/PDF)
- [ ] Webhook for external system integration

## License

MIT — Build something useful.