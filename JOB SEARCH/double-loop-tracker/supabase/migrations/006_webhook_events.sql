-- Double-Loop Tracker: Webhook Events Table for Idempotency
-- Tracks processed webhook events to prevent duplicate processing

-- ============================================
-- WEBHOOK EVENTS TABLE
-- ============================================

create table webhook_events (
  id uuid primary key default gen_random_uuid(),
  -- Svix message ID (unique per webhook delivery)
  svix_id text not null unique,
  -- Event type (e.g., 'email.sent', 'email.delivered')
  event_type text not null,
  -- Full event payload for debugging
  payload jsonb not null,
  -- When we processed this event
  processed_at timestamptz default now(),
  -- Source (resend, etc.)
  source text not null default 'resend'
);

create index idx_webhook_events_svix_id on webhook_events(svix_id);
create index idx_webhook_events_processed_at on webhook_events(processed_at);

-- RLS: Only brokers can view webhook events for their firm
alter table webhook_events enable row level security;

-- Brokers can view webhook events (linked via email_deliveries -> deals -> firms)
-- For simplicity, allow brokers to view all webhook events in their firm
-- Since webhook_events doesn't have firm_id directly, we join through email_deliveries
-- But for now, we allow service role to insert and brokers to view via a policy
-- that checks if they have access to the related deal

-- Service role can insert (for webhook handler)
create policy "webhook_events_service_insert" on webhook_events
  for insert with check (true);

-- Brokers can view webhook events for their firm's deals
create policy "webhook_events_broker_view" on webhook_events
  for select using (
    exists (
      select 1 from email_deliveries ed
      join deals d on d.id = ed.deal_id
      join profiles p on p.firm_id = d.firm_id
      where p.id = auth.uid()
      and p.role = 'broker'
      and ed.id = (
        select email_deliveries.id from email_deliveries
        where email_deliveries.resend_id = (
          select payload->>'email_id' from webhook_events where id = webhook_events.id
        )
      )
    )
  );

-- ============================================
-- ROLLBACK
-- ============================================

drop policy if exists "webhook_events_broker_view" on webhook_events;
drop policy if exists "webhook_events_service_insert" on webhook_events;
drop table if exists webhook_events;