import { createServerClient } from '@/lib/supabase/server';
import { getDealById, updateDealStatus, addDealParty, createPortalLink } from '@/lib/api/deals';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('firm_id, role')
    .eq('id', user.id)
    .single();

  if (!profile?.firm_id) return NextResponse.json({ error: 'No firm' }, { status: 403 });

  const { id } = await params;

  try {
    const deal = await getDealById(id, profile.firm_id);
    return NextResponse.json(deal);
  } catch (error) {
    console.error('GET /api/deals/[id] error:', error);
    return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const { id } = await params;

  try {
    const body = await req.json();

    if (body.status) {
      const deal = await updateDealStatus(id, profile.firm_id, body.status, body.reason);
      return NextResponse.json(deal);
    }

    if (body.party) {
      const party = await addDealParty(id, profile.firm_id, body.party);
      return NextResponse.json(party);
    }

    if (body.portal_link) {
      const link = await createPortalLink(id, profile.firm_id, body.portal_link.role, body.portal_link.email);
      return NextResponse.json(link);
    }

    return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
  } catch (error) {
    console.error('PATCH /api/deals/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 });
  }
}