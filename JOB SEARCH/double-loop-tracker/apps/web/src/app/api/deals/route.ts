import { createServerClient } from '@/lib/supabase/server';
import { getDeals, createDeal } from '@/lib/api/deals';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('firm_id, role')
    .eq('id', user.id)
    .single();

  if (!profile?.firm_id) return NextResponse.json({ error: 'No firm' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  try {
    const deals = await getDeals(profile.firm_id, status as any);
    return NextResponse.json(deals);
  } catch (error) {
    console.error('GET /api/deals error:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

  try {
    const body = await req.json();
    const deal = await createDeal(profile.firm_id, user.id, {
      title: body.title,
      client_id: body.client_id,
      underwriter_id: body.underwriter_id,
      inception_date: body.inception_date,
      renewal_date: body.renewal_date,
      expiry_date: body.expiry_date,
      sum_insured: body.sum_insured,
      premium: body.premium,
      currency: body.currency,
      risk_class: body.risk_class,
      notes: body.notes,
    });
    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error('POST /api/deals error:', error);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}