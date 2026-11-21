-- Double-Loop Tracker: Activity History (Comprehensive Audit Log)
-- Adds activity_history table for full audit trail beyond status changes

-- ============================================
-- ENUMS & TYPES
-- ============================================

create type activity_type as enum (
  'deal_created',
  'deal_updated',
  'deal_deleted',
  'status_changed',
  'document_uploaded',
  'document_deleted',
  'document_downloaded',
  'party_added',
  'party_removed',
  'party_updated',
  'note_added',
  'note_updated',
  'nudge_sent',
  'nudge_delivered',
  'nudge_opened',
  'nudge_clicked',
  'portal_link_created',
  'portal_link_accessed',
  'portal_link_expired',
  'reminder_triggered',
  'renewal_due',
  'settings_changed'
);

-- ============================================
-- ACTIVITY HISTORY TABLE
-- ============================================

create table activity_history (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references firms(id) on delete cascade,
  deal_id uuid references deals(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  type activity_type not null,
  -- Human-readable description
  description text not null,
  -- Metadata for filtering/searching
  metadata jsonb default '{}'::jsonb,
  -- IP address for security auditing
  ip_address inet,
  -- User agent for debugging
  user_agent text,
  created_at timestamptz default now()
);

-- ============================================
-- INDEXES
-- ============================================

create index idx_activity_history_firm on activity_history(firm_id);
create index idx_activity_history_deal on activity_history(deal_id);
create index idx_activity_history_user on activity_history(user_id);
create index idx_activity_history_type on activity_history(type);
create index idx_activity_history_created on activity_history(created_at desc);

-- Composite indexes for common queries
create index idx_activity_history_firm_deal on activity_history(firm_id, deal_id);
create index idx_activity_history_deal_created on activity_history(deal_id, created_at desc);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

alter table activity_history enable row level security;

-- Brokers see all firm activity
create policy "activity_broker_all" on activity_history
  for select using (
    firm_id = (select firm_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

-- Brokers can insert activity (via triggers/API)
create policy "activity_broker_insert" on activity_history
  for insert with check (
    firm_id = (select firm_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

-- Portal users (client/underwriter) see activity for their deal
create policy "activity_portal_view" on activity_history
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

-- ============================================
-- HELPER FUNCTION: Log Activity
-- ============================================

create or replace function public.log_activity(
  p_firm_id uuid,
  p_deal_id uuid,
  p_user_id uuid,
  p_type activity_type,
  p_description text,
  p_metadata jsonb default '{}'::jsonb
)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into activity_history (firm_id, deal_id, user_id, type, description, metadata)
  values (p_firm_id, p_deal_id, p_user_id, p_type, p_description, p_metadata);
end $$;

-- ============================================
-- TRIGGERS FOR AUTOMATIC ACTIVITY LOGGING
-- ============================================

-- Deal created
create or replace function public.log_deal_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform log_activity(
    new.firm_id,
    new.id,
    auth.uid(),
    'deal_created',
    'Deal created: ' || new.title,
    jsonb_build_object('reference', new.reference, 'status', new.status)
  );
  return new;
end $$;

create trigger deal_created_log
  after insert on deals
  for each row execute procedure public.log_deal_created();

-- Document uploaded
create or replace function public.log_document_uploaded()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform log_activity(
    (select firm_id from deals where id = new.deal_id),
    new.deal_id,
    new.uploaded_by,
    'document_uploaded',
    'Document uploaded: ' || new.filename,
    jsonb_build_object(
      'document_id', new.id,
      'category', new.category,
      'size_bytes', new.size_bytes
    )
  );
  return new;
end $$;

create trigger document_uploaded_log
  after insert on documents
  for each row execute procedure public.log_document_uploaded();

-- Document deleted
create or replace function public.log_document_deleted()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform log_activity(
    (select firm_id from deals where id = old.deal_id),
    old.deal_id,
    auth.uid(),
    'document_deleted',
    'Document deleted: ' || old.filename,
    jsonb_build_object(
      'document_id', old.id,
      'category', old.category
    )
  );
  return old;
end $$;

create trigger document_deleted_log
  after delete on documents
  for each row execute procedure public.log_document_deleted();

-- Party added
create or replace function public.log_party_added()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_firm_id uuid;
  v_profile_name text;
begin
  select firm_id into v_firm_id from deals where id = new.deal_id;
  select full_name into v_profile_name from profiles where id = new.profile_id;

  perform log_activity(
    v_firm_id,
    new.deal_id,
    auth.uid(),
    'party_added',
    'Party added: ' || coalesce(v_profile_name, 'Unknown') || ' as ' || new.role,
    jsonb_build_object(
      'party_id', new.id,
      'profile_id', new.profile_id,
      'role', new.role,
      'is_primary', new.is_primary
    )
  );
  return new;
end $$;

create trigger party_added_log
  after insert on deal_parties
  for each row execute procedure public.log_party_added();

-- Party removed
create or replace function public.log_party_removed()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_firm_id uuid;
  v_profile_name text;
begin
  select firm_id into v_firm_id from deals where id = old.deal_id;
  select full_name into v_profile_name from profiles where id = old.profile_id;

  perform log_activity(
    v_firm_id,
    old.deal_id,
    auth.uid(),
    'party_removed',
    'Party removed: ' || coalesce(v_profile_name, 'Unknown') || ' (' || old.role || ')',
    jsonb_build_object(
      'party_id', old.id,
      'profile_id', old.profile_id,
      'role', old.role
    )
  );
  return old;
end $$;

create trigger party_removed_log
  after delete on deal_parties
  for each row execute procedure public.log_party_removed();

-- Nudge sent
create or replace function public.log_nudge_sent()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_firm_id uuid;
begin
  select firm_id into v_firm_id from deals where id = new.deal_id;

  perform log_activity(
    v_firm_id,
    new.deal_id,
    new.sent_by,
    'nudge_sent',
    'Nudge sent to ' || new.target || ' via ' || new.channel,
    jsonb_build_object(
      'nudge_id', new.id,
      'target', new.target,
      'channel', new.channel,
      'subject', new.subject
    )
  );
  return new;
end $$;

create trigger nudge_sent_log
  after insert on nudges
  for each row execute procedure public.log_nudge_sent();

-- Portal link created
create or replace function public.log_portal_link_created()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_firm_id uuid;
begin
  select firm_id into v_firm_id from deals where id = new.deal_id;

  perform log_activity(
    v_firm_id,
    new.deal_id,
    auth.uid(),
    'portal_link_created',
    'Portal link created for ' || new.party_role,
    jsonb_build_object(
      'link_id', new.id,
      'party_role', new.party_role,
      'email', new.email,
      'expires_at', new.expires_at
    )
  );
  return new;
end $$;

create trigger portal_link_created_log
  after insert on portal_links
  for each row execute procedure public.log_portal_link_created();

-- ============================================
-- ROLLBACK (for migration down)
-- ============================================

-- Drop triggers
drop trigger if exists deal_created_log on deals;
drop trigger if exists document_uploaded_log on documents;
drop trigger if exists document_deleted_log on documents;
drop trigger if exists party_added_log on deal_parties;
drop trigger if exists party_removed_log on deal_parties;
drop trigger if exists nudge_sent_log on nudges;
drop trigger if exists portal_link_created_log on portal_links;

-- Drop function
drop function if exists public.log_activity(uuid, uuid, uuid, activity_type, text, jsonb);
drop function if exists public.log_deal_created();
drop function if exists public.log_document_uploaded();
drop function if exists public.log_document_deleted();
drop function if exists public.log_party_added();
drop function if exists public.log_party_removed();
drop function if exists public.log_nudge_sent();
drop function if exists public.log_portal_link_created();

-- Drop table (will cascade drop indexes, policies)
drop table if exists activity_history;

-- Drop enum
drop type if exists activity_type;