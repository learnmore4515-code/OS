-- Double-Loop Tracker: Initial Schema
-- Enables: 3-party deals (client, broker, underwriter) with document workflow

-- ============================================
-- ENUMS & TYPES
-- ============================================

create type party_role as enum ('client', 'broker', 'underwriter');
create type deal_status as enum ('draft', 'requested', 'received', 'with_underwriter', 'approved', 'referred', 'declined', 'closed');
create type document_category as enum ('submission', 'supporting', 'correspondence', 'endorsement', 'other');
create type nudge_target as enum ('client', 'underwriter');

-- ============================================
-- CORE TABLES
-- ============================================

-- Broker firms (multi-tenant root)
create table firms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  email_domain text, -- for auto-assigning users
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Users (extends auth.users via trigger)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  firm_id uuid references firms(id) on delete set null,
  full_name text,
  role party_role not null default 'broker',
  phone text,
  avatar_url text,
  timezone text default 'Africa/Nairobi',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Deals (the central workflow object)
create table deals (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references firms(id) on delete cascade,
  reference text not null, -- human-readable: "DL-2026-0042"
  title text not null, -- "Commercial Property - Nairobi CBD"
  status deal_status not null default 'draft',
  client_id uuid references profiles(id) on delete set null,
  broker_id uuid not null references profiles(id) on delete restrict,
  underwriter_id uuid references profiles(id) on delete set null,
  -- Key dates
  inception_date date,
  renewal_date date,
  expiry_date date,
  -- Financials
  sum_insured numeric(15,2),
  premium numeric(15,2),
  currency text default 'KES',
  -- Metadata
  risk_class text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  closed_at timestamptz,
  unique (firm_id, reference)
);

-- Deal parties (flexible many-to-many for additional contacts)
create table deal_parties (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role party_role not null,
  is_primary boolean default false,
  email_override text, -- if different from profile email
  created_at timestamptz default now(),
  unique (deal_id, profile_id, role)
);

-- Documents
create table documents (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  uploaded_by uuid not null references profiles(id) on delete restrict,
  category document_category not null default 'supporting',
  filename text not null,
  storage_path text not null, -- Supabase Storage path
  mime_type text not null,
  size_bytes bigint not null,
  -- Extracted data (populated by OCR/parsing job)
  extracted jsonb default '{}'::jsonb,
  -- Version control
  version int default 1,
  supersedes_id uuid references documents(id) on delete set null,
  created_at timestamptz default now()
);

-- Nudges (audit trail of follow-ups)
create table nudges (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  sent_by uuid not null references profiles(id) on delete restrict,
  target nudge_target not null,
  channel text not null default 'email', -- 'email', 'in_app', 'whatsapp'
  subject text,
  body text,
  sent_at timestamptz default now(),
  delivered_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz
);

-- Status history (immutable audit log)
create table status_history (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  changed_by uuid not null references profiles(id) on delete restrict,
  from_status deal_status,
  to_status deal_status not null,
  reason text,
  created_at timestamptz default now()
);

-- Magic links for portal access (clients/underwriters without accounts)
create table portal_links (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references deals(id) on delete cascade,
  party_role party_role not null, -- 'client' or 'underwriter'
  token text unique not null default encode(gen_random_bytes(32), 'hex'),
  email text not null,
  expires_at timestamptz not null default (now() + interval '30 days'),
  used_at timestamptz,
  created_at timestamptz default now()
);

-- ============================================
-- INDEXES
-- ============================================

create index idx_deals_firm_status on deals(firm_id, status);
create index idx_deals_broker on deals(broker_id);
create index idx_deals_client on deals(client_id);
create index idx_deals_underwriter on deals(underwriter_id);
create index idx_deals_renewal on deals(renewal_date) where renewal_date is not null;
create index idx_documents_deal on documents(deal_id);
create index idx_nudges_deal on nudges(deal_id);
create index idx_status_history_deal on status_history(deal_id);
create index idx_portal_links_token on portal_links(token);
create index idx_portal_links_deal_role on portal_links(deal_id, party_role);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

alter table firms enable row level security;
alter table profiles enable row level security;
alter table deals enable row level security;
alter table deal_parties enable row level security;
alter table documents enable row level security;
alter table nudges enable row level security;
alter table status_history enable row level security;
alter table portal_links enable row level security;

-- Firms: users see their own firm
create policy "firm_members_select" on firms
  for select using (id in (select firm_id from profiles where id = auth.uid()));

create policy "firm_admin_update" on firms
  for update using (id in (select firm_id from profiles where id = auth.uid() and role = 'broker'));

-- Profiles: users see firm members + themselves
create policy "profiles_firm_select" on profiles
  for select using (firm_id = (select firm_id from profiles where id = auth.uid()) or id = auth.uid());

create policy "profiles_self_update" on profiles
  for update using (id = auth.uid());

-- Deals: brokers see all firm deals; clients/underwriters see only their deals via portal_links
create policy "deals_broker_all" on deals
  for all using (
    firm_id = (select firm_id from profiles where id = auth.uid())
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

create policy "deals_portal_access" on deals
  for select using (
    exists (
      select 1 from portal_links pl
      where pl.deal_id = deals.id
      and pl.token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and pl.expires_at > now()
    )
  );

-- Deal parties: brokers manage; portal users see their deal's parties
create policy "deal_parties_broker_manage" on deal_parties
  for all using (
    deal_id in (select id from deals where firm_id = (select firm_id from profiles where id = auth.uid()))
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

create policy "deal_parties_portal_view" on deal_parties
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

-- Documents: brokers manage all; portal users upload/view their deal's docs
create policy "documents_broker_all" on documents
  for all using (
    deal_id in (select id from deals where firm_id = (select firm_id from profiles where id = auth.uid()))
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

create policy "documents_portal_upload" on documents
  for insert with check (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
      and party_role = 'client' -- only clients upload
    )
    and uploaded_by = auth.uid()
  );

create policy "documents_portal_view" on documents
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

-- Nudges: brokers only
create policy "nudges_broker_only" on nudges
  for all using (
    deal_id in (select id from deals where firm_id = (select firm_id from profiles where id = auth.uid()))
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

-- Status history: brokers write; portal users view
create policy "status_history_broker_write" on status_history
  for insert with check (
    deal_id in (select id from deals where firm_id = (select firm_id from profiles where id = auth.uid()))
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

create policy "status_history_portal_view" on status_history
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

-- Portal links: brokers create/manage; portal users validate via token
create policy "portal_links_broker_manage" on portal_links
  for all using (
    deal_id in (select id from deals where firm_id = (select firm_id from profiles where id = auth.uid()))
    and (select role from profiles where id = auth.uid()) = 'broker'
  );

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'broker')
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update updated_at timestamp
create or replace function public.update_updated_at()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger firms_updated_at before update on firms
  for each row execute procedure public.update_updated_at();

create trigger profiles_updated_at before update on profiles
  for each row execute procedure public.update_updated_at();

create trigger deals_updated_at before update on deals
  for each row execute procedure public.update_updated_at();

-- Generate deal reference (DL-YYYY-NNNN)
create or replace function public.generate_deal_reference(firm_uuid uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  yr text := to_char(now(), 'YYYY');
  seq int;
  ref text;
begin
  select coalesce(max(substring(reference from 'DL-' || yr || '-(\d+)$')::int), 0) + 1
  into seq
  from deals
  where firm_id = firm_uuid and reference like 'DL-' || yr || '-%';

  ref := 'DL-' || yr || '-' || lpad(seq::text, 4, '0');
  return ref;
end $$;

-- Auto-log status changes
create or replace function public.log_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status is distinct from new.status then
    insert into status_history (deal_id, changed_by, from_status, to_status)
    values (new.id, auth.uid(), old.status, new.status);

    if new.status = 'closed' then
      new.closed_at := now();
    end if;
  end if;
  return new;
end $$;

create trigger deals_status_log
  before update on deals
  for each row execute procedure public.log_status_change();

-- ============================================
-- STORAGE BUCKET (run in Supabase dashboard or via CLI)
-- ============================================
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values ('deal-documents', 'deal-documents', false, 52428800, array['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
--
-- create policy "deal_docs_broker_all" on storage.objects
--   for all using (bucket_id = 'deal-documents' and (storage.foldername(name))[1] in (select id::text from deals where firm_id = (select firm_id from profiles where id = auth.uid())));
-- create policy "deal_docs_portal_upload" on storage.objects
--   for insert with check (bucket_id = 'deal-documents' and (storage.foldername(name))[1] in (select deal_id::text from portal_links where token = current_setting('request.jwt.claims', true)::json->>'portal_token' and expires_at > now() and party_role = 'client'));
-- create policy "deal_docs_portal_view" on storage.objects
--   for select using (bucket_id = 'deal-documents' and (storage.foldername(name))[1] in (select deal_id::text from portal_links where token = current_setting('request.jwt.claims', true)::json->>'portal_token' and expires_at > now()));