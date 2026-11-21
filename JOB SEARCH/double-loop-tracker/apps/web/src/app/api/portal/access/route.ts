import { createServerClient } from '@/lib/supabase/server';
import { getDealByPortalToken } from '@/lib/api/deals';
import { getDocuments } from '@/lib/api/documents';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const portalToken = req.cookies.get('portal_token')?.value;

  if (!portalToken) {
    return NextResponse.json({ error: 'No portal token' }, { status: 401 });
  }

  try {
    const result = await getDealByPortalToken(portalToken);

    if (!result) {
      return NextResponse.json({ error: 'Invalid or expired portal link' }, { status: 403 });
    }

    const { deal, partyRole } = result;

    // Fetch documents for this deal
    const documents = await getDocuments(deal.id);

    // Filter documents based on role
    let visibleDocuments = documents;
    if (partyRole === 'client') {
      // Clients see all documents for their deal
      visibleDocuments = documents;
    } else if (partyRole === 'underwriter') {
      // Underwriters see submission + supporting + correspondence
      visibleDocuments = documents.filter(d =>
        ['submission', 'supporting', 'correspondence', 'endorsement'].includes(d.category)
      );
    }

    return NextResponse.json({
      deal,
      partyRole,
      documents: visibleDocuments,
    });
  } catch (error) {
    console.error('GET /api/portal/access error:', error);
    return NextResponse.json({ error: 'Failed to load portal' }, { status: 500 });
  }
}