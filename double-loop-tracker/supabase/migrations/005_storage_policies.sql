-- Double-Loop Tracker: Storage Policies for Deal Documents
-- Executable migration for storage bucket policies (moved from 004 comments)

-- ============================================
-- STORAGE BUCKET SETUP
-- ============================================

-- Create the deal-documents bucket if not exists
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'deal-documents',
  'deal-documents',
  false, -- private bucket
  52428800, -- 50MB limit
  array['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do nothing;

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- Enable RLS on storage.objects (already enabled by default)
-- These policies use the same validate_portal_access function from migration 004

-- Brokers: Full access to their firm's deal documents
-- Folder structure: deal-documents/{deal_id}/{filename}
create policy "deal_docs_broker_all" on storage.objects
  for all using (
    bucket_id = 'deal-documents'
    and (storage.foldername(name))[1] in (
      select id::text from deals
      where firm_id = (select firm_id from profiles where id = auth.uid())
    )
  );

-- Portal users (clients): Upload documents to their deal
-- Only clients can upload, not underwriters
create policy "deal_docs_portal_upload" on storage.objects
  for insert with check (
    bucket_id = 'deal-documents'
    and (storage.foldername(name))[1] in (
      select deal_id::text from deals
      where public.validate_portal_access(id::uuid) is not null
      and (
        select party_role from portal_links
        where token = public.get_portal_token()
        and deal_id = deals.id
      ) = 'client'
    )
  );

-- Portal users (clients and underwriters): View documents in their deal
create policy "deal_docs_portal_view" on storage.objects
  for select using (
    bucket_id = 'deal-documents'
    and (storage.foldername(name))[1] in (
      select deal_id::text from deals
      where public.validate_portal_access(id::uuid) is not null
    )
  );

-- ============================================
-- ROLLBACK
-- ============================================

-- Drop policies
drop policy if exists "deal_docs_broker_all" on storage.objects;
drop policy if exists "deal_docs_portal_upload" on storage.objects;
drop policy if exists "deal_docs_portal_view" on storage.objects;

-- Note: Bucket is not dropped on rollback as it may contain data
-- To fully remove: delete from storage.buckets where id = 'deal-documents';