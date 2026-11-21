-- Double-Loop Tracker: Automated Reminders & Scheduled Nudges
-- Adds reminder scheduling, email delivery tracking, and pg_cron jobs

-- ============================================
-- ENUMS & TYPES
-- ============================================

create type reminder_kind as enum ('client_documents', 'underwriter_followup');
create type reminder_status as enum ('pending', 'processing', 'sent', 'delivered', 'bounced', 'failed', 'cancelled');
create type email_delivery_status as enum ('queued', 'sending', 'sent', 'delivered', 'bounced', 'failed', 'complained');

-- ============================================
-- REMINDER SCHEDULES TABLE
-- ============================================

create table reminder_schedules (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  firm_id uuid not null references firms(id) on delete cascade,
  kind reminder_kind not null,
  -- Which reminder in the sequence (1 = first, 2 = second, etc.)
  sequence_number int not null default 1,
  -- When this reminder should be sent
  scheduled_for timestamptz not null,
  -- Current status
  status reminder_status not null default 'pending',
  -- Idempotency key to prevent duplicates (unique per deal+kind+sequence)
  idempotency_key text not null,
  -- Reference to the nudge that was sent (if any)
  nudge_id uuid references nudges(id) on delete set null,
  -- Error tracking
  last_error text,
  attempt_count int not null default 0,
  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  processed_at timestamptz,
  -- Ensure one reminder per deal/kind/sequence
  unique (deal_id, kind, sequence_number)
);

-- Indexes for scheduling queries
create index idx_reminder_schedules_due on reminder_schedules(scheduled_for) where status = 'pending';
create index idx_reminder_schedules_deal_kind on reminder_schedules(deal_id, kind);
create index idx_reminder_schedules_firm on reminder_schedules(firm_id);

-- ============================================
-- EMAIL DELIVERY TRACKING TABLE
-- ============================================

create table email_deliveries (
  id uuid primary key default gen_random_uuid(),
  nudge_id uuid not null references nudges(id) on delete cascade,
  deal_id uuid not null references deals(id) on delete cascade,
  firm_id uuid not null references firms(id) on delete cascade,
  -- Resend email ID
  resend_id text,
  -- Recipient
  to_email text not null,
  -- Delivery status
  status email_delivery_status not null default 'queued',
  -- Resend webhook events
  sent_at timestamptz,
  delivered_at timestamptz,
  bounced_at timestamptz,
  failed_at timestamptz,
  complained_at timestamptz,
  -- Bounce/complaint details
  bounce_type text,
  bounce_reason text,
  -- Raw webhook payload for debugging
  webhook_payload jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_email_deliveries_nudge on email_deliveries(nudge_id);
create index idx_email_deliveries_resend_id on email_deliveries(resend_id);
create index idx_email_deliveries_status on email_deliveries(status);

-- ============================================
-- FIRMS SETTINGS EXTENSION (for reminder config)
-- ============================================
-- Uses existing firms.settings JSONB column with these keys:
-- reminder_config: {
--   enabled: boolean (default: true),
--   client_first_delay_hours: int (default: 24),
--   client_second_delay_hours: int (default: 72),
--   underwriter_first_delay_hours: int (default: 48),
--   underwriter_second_delay_hours: int (default: 96),
--   max_reminders_per_kind: int (default: 2),
--   reminder_template_client: string (optional),
--   reminder_template_underwriter: string (optional)
-- }

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get reminder config for a firm (with defaults)
create or replace function public.get_reminder_config(p_firm_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_settings jsonb;
  v_config jsonb;
begin
  select settings into v_settings from firms where id = p_firm_id;

  v_config := coalesce(v_settings->'reminder_config', '{}'::jsonb);

  return jsonb_build_object(
    'enabled', coalesce((v_config->>'enabled')::boolean, true),
    'client_first_delay_hours', coalesce((v_config->>'client_first_delay_hours')::int, 24),
    'client_second_delay_hours', coalesce((v_config->>'client_second_delay_hours')::int, 72),
    'underwriter_first_delay_hours', coalesce((v_config->>'underwriter_first_delay_hours')::int, 48),
    'underwriter_second_delay_hours', coalesce((v_config->>'underwriter_second_delay_hours')::int, 96),
    'max_reminders_per_kind', coalesce((v_config->>'max_reminders_per_kind')::int, 2),
    'reminder_template_client', v_config->>'reminder_template_client',
    'reminder_template_underwriter', v_config->>'reminder_template_underwriter'
  );
end $$;

-- Check if all required documents are uploaded for a deal
create or replace function public.are_required_documents_complete(p_deal_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_submission_count int;
  v_supporting_count int;
begin
  -- Check for at least one submission pack document
  select count(*) into v_submission_count
  from documents
  where deal_id = p_deal_id and category = 'submission';

  -- Check for at least one supporting document
  select count(*) into v_supporting_count
  from documents
  where deal_id = p_deal_id and category = 'supporting';

  return v_submission_count > 0 and v_supporting_count > 0;
end $$;

-- Schedule initial reminders when deal status changes to 'requested'
create or replace function public.schedule_initial_reminders(p_deal_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_deal record;
  v_config jsonb;
  v_client_first_hours int;
  v_client_second_hours int;
  v_uw_first_hours int;
  v_uw_second_hours int;
  v_max_reminders int;
  v_now timestamptz := now();
  v_idempotency_base text;
begin
  -- Get deal details
  select * into v_deal from deals where id = p_deal_id;
  if not found then
    return;
  end if;

  -- Get firm reminder config
  v_config := public.get_reminder_config(v_deal.firm_id);

  -- Check if reminders are enabled
  if not (v_config->>'enabled')::boolean then
    return;
  end if;

  v_client_first_hours := (v_config->>'client_first_delay_hours')::int;
  v_client_second_hours := (v_config->>'client_second_delay_hours')::int;
  v_uw_first_hours := (v_config->>'underwriter_first_delay_hours')::int;
  v_uw_second_hours := (v_config->>'underwriter_second_delay_hours')::int;
  v_max_reminders := (v_config->>'max_reminders_per_kind')::int;

  v_idempotency_base := 'reminder_' || p_deal_id || '_' || to_char(v_now, 'YYYYMMDDHH24MISS');

  -- Schedule client document reminders (if client exists)
  if v_deal.client_id is not null then
    -- First reminder
    insert into reminder_schedules (deal_id, firm_id, kind, sequence_number, scheduled_for, idempotency_key)
    values (p_deal_id, v_deal.firm_id, 'client_documents', 1, v_now + (v_client_first_hours || ' hours')::interval, v_idempotency_base || '_client_1')
    on conflict (deal_id, kind, sequence_number) do nothing;

    -- Second reminder (if max_reminders >= 2)
    if v_max_reminders >= 2 then
      insert into reminder_schedules (deal_id, firm_id, kind, sequence_number, scheduled_for, idempotency_key)
      values (p_deal_id, v_deal.firm_id, 'client_documents', 2, v_now + (v_client_second_hours || ' hours')::interval, v_idempotency_base || '_client_2')
      on conflict (deal_id, kind, sequence_number) do nothing;
    end if;
  end if;

  -- Schedule underwriter follow-up reminders (if underwriter exists)
  if v_deal.underwriter_id is not null then
    -- First reminder
    insert into reminder_schedules (deal_id, firm_id, kind, sequence_number, scheduled_for, idempotency_key)
    values (p_deal_id, v_deal.firm_id, 'underwriter_followup', 1, v_now + (v_uw_first_hours || ' hours')::interval, v_idempotency_base || '_uw_1')
    on conflict (deal_id, kind, sequence_number) do nothing;

    -- Second reminder (if max_reminders >= 2)
    if v_max_reminders >= 2 then
      insert into reminder_schedules (deal_id, firm_id, kind, sequence_number, scheduled_for, idempotency_key)
      values (p_deal_id, v_deal.firm_id, 'underwriter_followup', 2, v_now + (v_uw_second_hours || ' hours')::interval, v_idempotency_base || '_uw_2')
      on conflict (deal_id, kind, sequence_number) do nothing;
    end if;
  end if;
end $$;

-- Trigger to schedule reminders when deal status becomes 'requested'
create or replace function public.trigger_schedule_reminders()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Only schedule when status changes TO 'requested'
  if old.status is distinct from new.status and new.status = 'requested' then
    perform public.schedule_initial_reminders(new.id);
  end if;
  return new;
end $$;

create trigger deals_schedule_reminders
  after update on deals
  for each row execute procedure public.trigger_schedule_reminders();

-- Cancel pending reminders when documents are complete (for client_documents)
create or replace function public.cancel_client_reminders_if_complete(p_deal_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.are_required_documents_complete(p_deal_id) then
    update reminder_schedules
    set status = 'cancelled', updated_at = now()
    where deal_id = p_deal_id
    and kind = 'client_documents'
    and status = 'pending';
  end if;
end $$;

-- Trigger to cancel client reminders when documents uploaded
create or replace function public.trigger_cancel_client_reminders()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.cancel_client_reminders_if_complete(new.deal_id);
  return new;
end $$;

create trigger documents_cancel_client_reminders
  after insert on documents
  for each row execute procedure public.trigger_cancel_client_reminders();

-- ============================================
-- CORE REMINDER PROCESSING FUNCTION
-- ============================================

-- Process due reminders (called by pg_cron)
-- Returns number of reminders processed
create or replace function public.process_due_reminders(p_batch_size int default 50)
returns int language plpgsql security definer set search_path = public as $$
declare
  v_reminder record;
  v_processed int := 0;
  v_deal record;
  v_recipient record;
  v_subject text;
  v_body text;
  v_config jsonb;
  v_template text;
  v_nudge_id uuid;
  v_email_id uuid;
  v_portal_url text;
begin
  -- Lock and fetch due reminders (SKIP LOCKED for concurrent safety)
  for v_reminder in
    select * from reminder_schedules
    where status = 'pending'
    and scheduled_for <= now()
    order by scheduled_for
    limit p_batch_size
    for update skip locked
  loop
    -- Double-check status after lock (defense in depth)
    if (select status from reminder_schedules where id = v_reminder.id) != 'pending' then
      continue;
    end if;

    -- Mark as processing to prevent duplicate processing
    update reminder_schedules
    set status = 'processing', attempt_count = attempt_count + 1, updated_at = now()
    where id = v_reminder.id;

    -- Get deal details
    select d.*,
      c.email as client_email, c.full_name as client_name,
      u.email as uw_email, u.full_name as uw_name
    into v_deal
    from deals d
    left join profiles c on d.client_id = c.id
    left join profiles u on d.underwriter_id = u.id
    where d.id = v_reminder.deal_id;

    if not found then
      update reminder_schedules
      set status = 'failed', last_error = 'Deal not found', updated_at = now()
      where id = v_reminder.id;
      continue;
    end if;

    -- Check if we should skip (documents complete for client reminders)
    if v_reminder.kind = 'client_documents' and public.are_required_documents_complete(v_deal.id) then
      update reminder_schedules
      set status = 'cancelled', updated_at = now()
      where id = v_reminder.id;
      continue;
    end if;

    -- Check if max reminders reached for this kind
    v_config := public.get_reminder_config(v_deal.firm_id);
    if v_reminder.sequence_number > (v_config->>'max_reminders_per_kind')::int then
      update reminder_schedules
      set status = 'cancelled', updated_at = now()
      where id = v_reminder.id;
      continue;
    end if;

    -- Determine recipient and template
    if v_reminder.kind = 'client_documents' then
      if v_deal.client_email is null then
        update reminder_schedules
        set status = 'failed', last_error = 'Client email not found', updated_at = now()
        where id = v_reminder.id;
        continue;
      end if;
      v_recipient := row(v_deal.client_email, v_deal.client_name)::record;
      v_template := v_config->>'reminder_template_client';
      v_subject := v_template ? 'subject' : 'Documents needed for your insurance application - ' || v_deal.reference;
      v_body := v_template ? 'body' :
        'Dear ' || coalesce(v_deal.client_name, 'Client') || ',' || E'\n\n' ||
        'This is reminder #' || v_reminder.sequence_number || ' regarding your insurance application (' || v_deal.reference || ').' || E'\n\n' ||
        'We are still waiting for the following documents to proceed with underwriting:' || E'\n' ||
        '- Submission pack (completed proposal form)' || E'\n' ||
        '- Supporting documents (risk details, financials, etc.)' || E'\n\n' ||
        'Please upload them via your portal link.' || E'\n\n' ||
        'Thank you,' || E'\n' ||
        'Your Insurance Broker';
    else
      if v_deal.uw_email is null then
        update reminder_schedules
        set status = 'failed', last_error = 'Underwriter email not found', updated_at = now()
        where id = v_reminder.id;
        continue;
      end if;
      v_recipient := row(v_deal.uw_email, v_deal.uw_name)::record;
      v_template := v_config->>'reminder_template_underwriter';
      v_subject := v_template ? 'subject' : 'Follow-up: Underwriting review needed - ' || v_deal.reference;
      v_body := v_template ? 'body' :
        'Dear ' || coalesce(v_deal.uw_name, 'Underwriter') || ',' || E'\n\n' ||
        'This is follow-up #' || v_reminder.sequence_number || ' regarding the underwriting review for ' || v_deal.reference || '.' || E'\n\n' ||
        'Please review the submission pack and provide your assessment.' || E'\n\n' ||
        'Thank you,' || E'\n' ||
        'Double-Loop Tracker';
    end if;

    -- Create the nudge record
    v_portal_url := current_setting('app.portal_base_url', true) || '/portal?deal=' || v_deal.id;
    if v_portal_url = '' or v_portal_url like '%portal_base_url%' then
      v_portal_url := 'https://app.doubleloop.example.com/portal?deal=' || v_deal.id;
    end if;

    insert into nudges (deal_id, sent_by, target, channel, subject, body, sent_at)
    values (
      v_deal.id,
      v_deal.broker_id,
      case when v_reminder.kind = 'client_documents' then 'client' else 'underwriter' end,
      'email',
      v_subject,
      v_body,
      now()
    )
    returning id into v_nudge_id;

    -- Record email delivery tracking
    insert into email_deliveries (nudge_id, deal_id, firm_id, to_email, status)
    values (v_nudge_id, v_deal.id, v_deal.firm_id, (v_recipient).email, 'queued')
    returning id into v_email_id;

    -- Update reminder schedule with nudge reference
    update reminder_schedules
    set status = 'sent', nudge_id = v_nudge_id, processed_at = now(), updated_at = now()
    where id = v_reminder.id;

    -- Log activity
    perform log_activity(
      v_deal.firm_id,
      v_deal.id,
      v_deal.broker_id,
      'reminder_triggered',
      'Automated reminder sent: ' || v_reminder.kind || ' #' || v_reminder.sequence_number,
      jsonb_build_object(
        'reminder_id', v_reminder.id,
        'nudge_id', v_nudge_id,
        'kind', v_reminder.kind,
        'sequence', v_reminder.sequence_number,
        'recipient', (v_recipient).email
      )
    );

    v_processed := v_processed + 1;
  end loop;

  return v_processed;
end $$;

-- ============================================
-- EMAIL DELIVERY WEBHOOK HANDLER
-- ============================================

-- Process Resend webhook events
create or replace function public.handle_resend_webhook(
  p_event_type text,
  p_payload jsonb
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_email_id uuid;
  v_resend_id text;
  v_nudge_id uuid;
  v_status email_delivery_status;
begin
  -- Extract Resend email ID from payload
  v_resend_id := p_payload->>'email_id';
  if v_resend_id is null then
    v_resend_id := p_payload->'data'->>'email_id';
  end if;

  if v_resend_id is null then
    raise notice 'No email_id in webhook payload';
    return;
  end if;

  -- Find our email delivery record
  select id, nudge_id into v_email_id, v_nudge_id
  from email_deliveries
  where resend_id = v_resend_id;

  if not found then
    raise notice 'No email_delivery record for resend_id: %', v_resend_id;
    return;
  end if;

  -- Map Resend event to our status
  v_status := case p_event_type
    when 'email.sent' then 'sent'
    when 'email.delivered' then 'delivered'
    when 'email.bounced' then 'bounced'
    when 'email.failed' then 'failed'
    when 'email.complained' then 'complained'
    else 'queued'
  end;

  -- Update email delivery
  update email_deliveries
  set
    status = v_status,
    sent_at = case when p_event_type = 'email.sent' then now() else sent_at end,
    delivered_at = case when p_event_type = 'email.delivered' then now() else delivered_at end,
    bounced_at = case when p_event_type = 'email.bounced' then now() else bounced_at end,
    failed_at = case when p_event_type = 'email.failed' then now() else failed_at end,
    complained_at = case when p_event_type = 'email.complained' then now() else complained_at end,
    bounce_type = case when p_event_type = 'email.bounced' then p_payload->'data'->>'bounce_type' else bounce_type end,
    bounce_reason = case when p_event_type = 'email.bounced' then p_payload->'data'->>'bounce_reason' else bounce_reason end,
    webhook_payload = p_payload,
    updated_at = now()
  where id = v_email_id;

  -- Update nudge delivered_at when email delivered
  if p_event_type = 'email.delivered' and v_nudge_id is not null then
    update nudges
    set delivered_at = now()
    where id = v_nudge_id and delivered_at is null;

    -- Log activity
    perform log_activity(
      (select firm_id from deals where id = (select deal_id from email_deliveries where id = v_email_id)),
      (select deal_id from email_deliveries where id = v_email_id),
      (select sent_by from nudges where id = v_nudge_id),
      'nudge_delivered',
      'Automated reminder email delivered',
      jsonb_build_object('nudge_id', v_nudge_id, 'resend_id', v_resend_id)
    );
  end if;

  -- Log failure activity
  if p_event_type in ('email.bounced', 'email.failed', 'email.complained') and v_nudge_id is not null then
    perform log_activity(
      (select firm_id from deals where id = (select deal_id from email_deliveries where id = v_email_id)),
      (select deal_id from email_deliveries where id = v_email_id),
      (select sent_by from nudges where id = v_nudge_id),
      'nudge_failed',
      'Automated reminder email ' || p_event_type,
      jsonb_build_object(
        'nudge_id', v_nudge_id,
        'resend_id', v_resend_id,
        'error', p_payload->'data'->>'error'
      )
    );
  end if;
end $$;

-- ============================================
-- RLS POLICIES
-- ============================================

alter table reminder_schedules enable row level security;
alter table email_deliveries enable row level security;

-- Reminder schedules: brokers manage their firm's
create policy "reminder_schedules_broker_all" on reminder_schedules
  for all using (
    firm_id = (select firm_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

-- Email deliveries: brokers view their firm's
create policy "email_deliveries_broker_view" on email_deliveries
  for select using (
    firm_id = (select firm_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

-- System can insert email deliveries (via triggers)
create policy "email_deliveries_system_insert" on email_deliveries
  for insert with check (true);

-- ============================================
-- PG_CRON SETUP (run in Supabase SQL editor)
-- ============================================
-- Enable pg_cron extension (run once in Supabase dashboard)
-- create extension if not exists pg_cron;
-- create extension if not exists pg_net; -- for http requests if needed

-- Schedule the reminder processor to run every 15 minutes
-- select cron.schedule(
--   'process-due-reminders',
--   '*/15 * * * *', -- every 15 minutes
--   $$ select public.process_due_reminders(50); $$
-- );

-- ============================================
-- ROLLBACK
-- ============================================

-- Drop pg_cron job
-- select cron.unschedule('process-due-reminders');

-- Drop triggers
drop trigger if exists deals_schedule_reminders on deals;
drop trigger if exists documents_cancel_client_reminders on documents;

-- Drop functions
drop function if exists public.get_reminder_config(uuid);
drop function if exists public.are_required_documents_complete(uuid);
drop function if exists public.schedule_initial_reminders(uuid);
drop function if exists public.trigger_schedule_reminders();
drop function if exists public.cancel_client_reminders_if_complete(uuid);
drop function if exists public.trigger_cancel_client_reminders();
drop function if exists public.process_due_reminders(int);
drop function if exists public.handle_resend_webhook(text, jsonb);

-- Drop tables (cascades to indexes, policies)
drop table if exists email_deliveries;
drop table if exists reminder_schedules;

-- Drop enums
drop type if exists email_delivery_status;
drop type if exists reminder_status;
drop type if exists reminder_kind;