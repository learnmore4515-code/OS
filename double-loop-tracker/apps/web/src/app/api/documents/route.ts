import { createServerClient } from '@/lib/supabase/server';
import { getDocuments, uploadDocument, deleteDocument, getDocumentSignedUrl } from '@/lib/api/documents';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();

  // Check for portal token
  const portalToken = req.cookies.get('portal_token')?.value;

  const { searchParams } = new URL(req.url);
  const dealId = searchParams.get('deal_id');

  if (!dealId) return NextResponse.json({ error: 'deal_id required' }, { status: 400 });

  // If portal token, validate access
  if (portalToken && !user) {
    const { data: link } = await supabase
      .from('portal_links')
      .select('deal_id')
      .eq('token', portalToken)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (!link || link.deal_id !== dealId) {
      return NextResponse.json({ error: 'Invalid portal access' }, { status: 403 });
    }
  } else if (user) {
    // Verify user has access to this deal
    const { data: profile } = await supabase
      .from('profiles')
      .select('firm_id, role')
      .eq('id', user.id)
      .single();

    if (!profile?.firm_id) return NextResponse.json({ error: 'No firm' }, { status: 403 });

    const { data: deal } = await supabase
      .from('deals')
      .select('id')
      .eq('id', dealId)
      .eq('firm_id', profile.firm_id)
      .single();

    if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
  } else {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const documents = await getDocuments(dealId);
    return NextResponse.json(documents);
  } catch (error) {
    console.error('GET /api/documents error:', error);
    return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  const portalToken = req.cookies.get('portal_token')?.value;

  if (!user && !portalToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const dealId = formData.get('deal_id') as string;
    const category = formData.get('category') as string || 'supporting';
    const safeName = formData.get('safe_name') as string || file.name;

    if (!file || !dealId) {
      return NextResponse.json({ error: 'file and deal_id required' }, { status: 400 });
    }

    // Validate access
    let uploadedBy: string;

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('firm_id, role')
        .eq('id', user.id)
        .single();

      if (!profile?.firm_id) return NextResponse.json({ error: 'No firm' }, { status: 403 });

      const { data: deal } = await supabase
        .from('deals')
        .select('id')
        .eq('id', dealId)
        .eq('firm_id', profile.firm_id)
        .single();

      if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
      uploadedBy = user.id;
    } else {
      // Portal user (client only)
      const { data: link } = await supabase
        .from('portal_links')
        .select('deal_id, party_role, email')
        .eq('token', portalToken!)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (!link || link.deal_id !== dealId || link.party_role !== 'client') {
        return NextResponse.json({ error: 'Invalid portal access' }, { status: 403 });
      }

      // Get or create profile for portal user
      const { data: portalProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', link.email)
        .single();

      if (!portalProfile) {
        return NextResponse.json({ error: 'Portal user not found' }, { status: 404 });
      }
      uploadedBy = portalProfile.id;
    }

    // Upload to Supabase Storage (using sanitized filename)
    const storagePath = `${dealId}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from('deal-documents')
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Create document record
    const document = await uploadDocument(dealId, uploadedBy, file, category as any, storagePath);

    return NextResponse.json(document, { status: 201 });
  } catch (error) {
    console.error('POST /api/documents error:', error);
    return NextResponse.json({ error: 'Failed to upload document' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('firm_id, role')
    .eq('id', user.id)
    .single();

  if (!profile?.firm_id || profile.role !== 'broker') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const documentId = searchParams.get('id');
  const dealId = searchParams.get('deal_id');

  if (!documentId || !dealId) {
    return NextResponse.json({ error: 'id and deal_id required' }, { status: 400 });
  }

  // Verify deal belongs to firm
  const { data: deal } = await supabase
    .from('deals')
    .select('id')
    .eq('id', dealId)
    .eq('firm_id', profile.firm_id)
    .single();

  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 });

  try {
    // Get document to delete from storage
    const { data: doc } = await supabase
      .from('documents')
      .select('storage_path')
      .eq('id', documentId)
      .eq('deal_id', dealId)
      .single();

    if (doc) {
      await supabase.storage.from('deal-documents').remove([doc.storage_path]);
    }

    await deleteDocument(documentId, dealId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/documents error:', error);
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}