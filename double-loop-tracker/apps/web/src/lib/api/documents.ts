import { createServerClient } from '@/lib/supabase/server';
import type { Document, DocumentCategory } from '@/lib/types';

export async function getDocuments(dealId: string) {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('documents')
    .select(`
      *,
      uploader:profiles!documents_uploaded_by_fkey (id, full_name, email)
    `)
    .eq('deal_id', dealId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as Document[];
}

export async function uploadDocument(
  dealId: string,
  uploadedBy: string,
  file: File,
  category: DocumentCategory,
  storagePath: string
) {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('documents')
    .insert({
      deal_id: dealId,
      uploaded_by: uploadedBy,
      category,
      filename: file.name,
      storage_path: storagePath,
      mime_type: file.type,
      size_bytes: file.size,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Document;
}

export async function deleteDocument(documentId: string, dealId: string) {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', documentId)
    .eq('deal_id', dealId);

  if (error) throw error;
  return true;
}

export async function getDocumentSignedUrl(storagePath: string) {
  const supabase = await createServerClient();

  const { data, error } = await supabase.storage
    .from('deal-documents')
    .createSignedUrl(storagePath, 60 * 60); // 1 hour

  if (error) throw error;
  return data.signedUrl;
}