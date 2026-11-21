import { createServerClient } from '@/lib/supabase/server';
import type { Deal, DealStatus, PartyRole } from '@/lib/types';

export async function getDeals(firmId: string, status?: DealStatus) {
  const supabase = await createServerClient();

  let query = supabase
    .from('deals')
    .select(`
      *,
      client:profiles!deals_client_id_fkey (id, full_name, email, phone),
      broker:profiles!deals_broker_id_fkey (id, full_name, email),
      underwriter:profiles!deals_underwriter_id_fkey (id, full_name, email),
      parties:deal_parties (*, profile:profiles(*)),
      documents:documents (*, uploader:profiles!documents_uploaded_by_fkey (id, full_name))
    `)
    .eq('firm_id', firmId)
    .order('updated_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as Deal[];
}

export async function getDealById(dealId: string, firmId: string) {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('deals')
    .select(`
      *,
      client:profiles!deals_client_id_fkey (id, full_name, email, phone),
      broker:profiles!deals_broker_id_fkey (id, full_name, email),
      underwriter:profiles!deals_underwriter_id_fkey (id, full_name, email),
      parties:deal_parties (*, profile:profiles(*)),
      documents:documents (*, uploader:profiles!documents_uploaded_by_fkey (id, full_name))
    `)
    .eq('id', dealId)
    .eq('firm_id', firmId)
    .single();

  if (error) throw error;
  return data as Deal;
}

export async function getDealByPortalToken(token: string) {
  const supabase = await createServerClient();

  // Validate portal link
  const { data: link, error: linkError } = await supabase
    .from('portal_links')
    .select('deal_id, party_role, expires_at')
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .single();

  if (linkError || !link) return null;

  // Get deal with limited fields for portal
  const { data, error } = await supabase
    .from('deals')
    .select(`
      id, firm_id, reference, title, status, client_id, broker_id, underwriter_id,
      inception_date, renewal_date, expiry_date, sum_insured, premium, currency, risk_class, notes,
      created_at, updated_at, closed_at,
      client:profiles!deals_client_id_fkey (id, full_name, email, phone),
      broker:profiles!deals_broker_id_fkey (id, full_name, email),
      underwriter:profiles!deals_underwriter_id_fkey (id, full_name, email),
      parties:deal_parties (*, profile:profiles(id, full_name, email, phone)),
      documents:documents (id, category, filename, mime_type, size_bytes, created_at, uploader:profiles!documents_uploaded_by_fkey (id, full_name))
    `)
    .eq('id', link.deal_id)
    .single();

  if (error) throw error;
  return { deal: data as unknown as Deal, partyRole: link.party_role as PartyRole };
}

export async function createDeal(
  firmId: string,
  brokerId: string,
  input: {
    title: string;
    client_id?: string;
    underwriter_id?: string;
    inception_date?: string;
    renewal_date?: string;
    expiry_date?: string;
    sum_insured?: number;
    premium?: number;
    currency?: string;
    risk_class?: string;
    notes?: string;
  }
) {
  const supabase = await createServerClient();

  // Generate reference
  const { data: reference } = await supabase.rpc('generate_deal_reference', {
    firm_uuid: firmId,
  });

  const { data, error } = await supabase
    .from('deals')
    .insert({
      firm_id: firmId,
      reference,
      title: input.title,
      broker_id: brokerId,
      client_id: input.client_id,
      underwriter_id: input.underwriter_id,
      inception_date: input.inception_date,
      renewal_date: input.renewal_date,
      expiry_date: input.expiry_date,
      sum_insured: input.sum_insured,
      premium: input.premium,
      currency: input.currency || 'KES',
      risk_class: input.risk_class,
      notes: input.notes,
      status: 'draft',
    })
    .select()
    .single();

  if (error) throw error;
  return data as Deal;
}

export async function updateDealStatus(
  dealId: string,
  firmId: string,
  status: DealStatus,
  reason?: string
) {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('deals')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', dealId)
    .eq('firm_id', firmId)
    .select()
    .single();

  if (error) throw error;
  return data as Deal;
}

export async function addDealParty(
  dealId: string,
  firmId: string,
  input: {
    profile_id: string;
    role: PartyRole;
    is_primary?: boolean;
    email_override?: string;
  }
) {
  const supabase = await createServerClient();

  // Verify deal belongs to firm
  const { data: deal } = await supabase
    .from('deals')
    .select('id')
    .eq('id', dealId)
    .eq('firm_id', firmId)
    .single();

  if (!deal) throw new Error('Deal not found');

  const { data, error } = await supabase
    .from('deal_parties')
    .insert({
      deal_id: dealId,
      profile_id: input.profile_id,
      role: input.role,
      is_primary: input.is_primary || false,
      email_override: input.email_override,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createPortalLink(
  dealId: string,
  firmId: string,
  partyRole: 'client' | 'underwriter',
  email: string
) {
  const supabase = await createServerClient();

  // Verify deal belongs to firm
  const { data: deal } = await supabase
    .from('deals')
    .select('id')
    .eq('id', dealId)
    .eq('firm_id', firmId)
    .single();

  if (!deal) throw new Error('Deal not found');

  // Invalidate existing links for this role
  await supabase
    .from('portal_links')
    .update({ expires_at: new Date().toISOString() })
    .eq('deal_id', dealId)
    .eq('party_role', partyRole);

  const { data, error } = await supabase
    .from('portal_links')
    .insert({
      deal_id: dealId,
      party_role: partyRole,
      email,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}