-- Double-Loop Tracker: Portal Authorization Fix
-- Replaces unreliable JWT claims approach with header-based portal token validation

-- ============================================
-- HELPER FUNCTION: Get portal token from request header
-- ============================================

-- This function reads the portal token from the request header
-- which is set by Next.js middleware (x-portal-token)
create or replace function public.get_portal_token()
returns text language plpgsql security definer set search_path = public as $$
declare
  v_token text;
begin
  -- Try to get from request headers (set by middleware)
  -- current_setting('request.headers', true) returns JSON of all headers
  begin
    v_token := current_setting('request.headers', true)::json->>'x-portal-token';
  exception when others then
    v_token := null;
  end;

  return v_token;
end $$;

-- ============================================
-- VALIDATE PORTAL ACCESS FUNCTION
-- ============================================

-- Returns deal_id if portal token is valid, null otherwise
create or replace function public.validate_portal_access(p_deal_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_token text;
  v_link record;
begin
  v_token := public.get_portal_token();

  if v_token is null then
    return null;
  end if;

  select pl.deal_id into v_link
  from portal_links pl
  where pl.token = v_token
  and pl.expires_at > now()
  and (p_deal_id is null or pl.deal_id = p_deal_id);

  if not found then
    return null;
  end if;

  return v_link.deal_id;
end $$;

-- ============================================
-- UPDATED RLS POLICIES USING HEADER-BASED AUTH
-- ============================================

-- Deals: portal users see only their deal
drop policy if exists "deals_portal_access" on deals;
create policy "deals_portal_access" on deals
  for select using (
    public.validate_portal_access(id) is not null
  );

-- Deal parties: portal users see their deal's parties
drop policy if exists "deal_parties_portal_view" on deal_parties;
create policy "deal_parties_portal_view" on deal_parties
  for select using (
    public.validate_portal_access(deal_id) is not null
  );

-- Documents: portal users upload/view their deal's docs
drop policy if exists "documents_portal_upload" on documents;
create policy "documents_portal_upload" on documents
  for insert with check (
    public.validate_portal_access(deal_id) is not null
    and uploaded_by = auth.uid()
    and (
      select party_role from portal_links
      where token = public.get_portal_token()
      and deal_id = documents.deal_id
    ) = 'client'
  );

drop policy if exists "documents_portal_view" on documents;
create policy "documents_portal_view" on documents
  for select using (
    public.validate_portal_access(deal_id) is not null
  );

-- Status history: portal users view
drop policy if exists "status_history_portal_view" on status_history;
create policy "status_history_portal_view" on status_history
  for select using (
    public.validate_portal_access(deal_id) is not null
  );

-- Activity history: portal users view
drop policy if exists "activity_portal_view" on activity_history;
create policy "activity_portal_view" on activity_history
  for select using (
    deal_id is not null and public.validate_portal_access(deal_id) is not null
  );

-- ============================================
-- STORAGE POLICIES (run in Supabase dashboard or via CLI)
-- ============================================
-- These use the same validate_portal_access function
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values ('deal-documents', 'deal-documents', false, 52428800, array['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
--
-- create policy "deal_docs_broker_all" on storage.objects
--   for all using (bucket_id = 'deal-documents' and (storage.foldername(name))[1] in (select id::text from deals where firm_id = (select firm_id from profiles where id = auth.uid())));
-- create policy "deal_docs_portal_upload" on storage.objects
--   for insert with check (bucket_id = 'deal-documents' and (storage.foldername(name))[1] in (select deal_id::text from deals where public.validate_portal_access(id::uuid) is not null and (select party_role from portal_links where token = public.get_portal_token() and deal_id = id::uuid) = 'client'));
-- create policy "deal_docs_portal_view" on storage.objects
--   for select using (bucket_id = 'deal-documents' and (storage.foldername(name))[1] in (select deal_id::text from deals where public.validate_portal_access(id::uuid) is not null));

-- ============================================
-- ROLLBACK
-- ============================================

-- Restore old policies
drop policy if exists "deals_portal_access" on deals;
create policy "deals_portal_access" on deals
  for select using (
    exists (
      select 1 from portal_links pl
      where pl.deal_id = deals.id
      and pl.token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and pl.expires_at > now()
    )
  );

drop policy if exists "deal_parties_portal_view" on deal_parties;
create policy "deal_parties_portal_view" on deal_parties
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

drop policy if exists "documents_portal_upload" on documents;
create policy "documents_portal_upload" on documents
  for insert with check (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
      and party_role = 'client'
    )
    and uploaded_by = auth.uid()
  );

drop policy if exists "documents_portal_view" on documents;
create policy "documents_portal_view" on documents
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

drop policy if exists "status_history_portal_view" on status_history;
create policy "status_history_portal_view" on status_history
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

drop policy if exists "activity_portal_view" on activity_history;
create policy "activity_portal_view" on activity_history
  for select using (
    deal_id in (
      select deal_id from portal_links
      where token = current_setting('request.jwt.claims', true)::json->>'portal_token'
      and expires_at > now()
    )
  );

-- Drop helper functions
drop function if exists public.validate_portal_access(uuid);
drop function if exists public.get_portal_token();