import { createServerClient } from '@/lib/supabase/server';
import { getNudges, sendNudge } from '@/lib/api/nudges';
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

  if (!profile?.firm_id || profile.role !== 'broker') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const dealId = searchParams.get('deal_id');

  if (!dealId) return NextResponse.json({ error: 'deal_id required' }, { status: 400 });

  // Verify deal belongs to firm
  const { data: deal } = await supabase
    .from('deals')
    .select('id')
    .eq('id', dealId)
    .eq('firm_id', profile.firm_id)
    .single();

  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 });

  try {
    const nudges = await getNudges(dealId);
    return NextResponse.json(nudges);
  } catch (error) {
    console.error('GET /api/nudges error:', error);
    return NextResponse.json({ error: 'Failed to fetch nudges' }, { status: 500 });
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
    const { deal_id, target, subject, body: nudgeBody, channel } = body;

    if (!deal_id || !target || !subject || !nudgeBody) {
      return NextResponse.json({ error: 'deal_id, target, subject, body required' }, { status: 400 });
    }

    // Verify deal belongs to firm
    const { data: deal } = await supabase
      .from('deals')
      .select('id')
      .eq('id', deal_id)
      .eq('firm_id', profile.firm_id)
      .single();

    if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 });

    const nudge = await sendNudge(deal_id, user.id, target, subject, nudgeBody, channel || 'email');
    return NextResponse.json(nudge, { status: 201 });
  } catch (error) {
    console.error('POST /api/nudges error:', error);
    return NextResponse.json({ error: 'Failed to send nudge' }, { status: 500 });
  }
}