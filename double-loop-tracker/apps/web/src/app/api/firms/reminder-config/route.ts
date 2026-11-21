import { createServerClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ReminderConfigSchema = z.object({
  enabled: z.boolean().default(true),
  client_first_delay_hours: z.number().int().min(1).max(168).default(24), // max 1 week
  client_second_delay_hours: z.number().int().min(1).max(168).default(72),
  underwriter_first_delay_hours: z.number().int().min(1).max(168).default(48),
  underwriter_second_delay_hours: z.number().int().min(1).max(168).default(96),
  max_reminders_per_kind: z.number().int().min(1).max(5).default(2),
  reminder_template_client: z.string().optional(),
  reminder_template_underwriter: z.string().optional(),
});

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

  const { data: firm } = await supabase
    .from('firms')
    .select('settings')
    .eq('id', profile.firm_id)
    .single();

  if (!firm) {
    return NextResponse.json({ error: 'Firm not found' }, { status: 404 });
  }

  const config = firm.settings?.reminder_config || {};

  // Return with defaults applied
  return NextResponse.json({
    enabled: config.enabled ?? true,
    client_first_delay_hours: config.client_first_delay_hours ?? 24,
    client_second_delay_hours: config.client_second_delay_hours ?? 72,
    underwriter_first_delay_hours: config.underwriter_first_delay_hours ?? 48,
    underwriter_second_delay_hours: config.underwriter_second_delay_hours ?? 96,
    max_reminders_per_kind: config.max_reminders_per_kind ?? 2,
    reminder_template_client: config.reminder_template_client || null,
    reminder_template_underwriter: config.reminder_template_underwriter || null,
  });
}

export async function PATCH(req: NextRequest) {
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
    const config = ReminderConfigSchema.parse(body);

    // Fetch current settings first
    const { data: currentFirm, error: fetchError } = await supabase
      .from('firms')
      .select('settings')
      .eq('id', profile.firm_id)
      .single();

    if (fetchError) throw fetchError;

    const { data: firm, error } = await supabase
      .from('firms')
      .update({
        settings: {
          ...(currentFirm.settings || {}),
          reminder_config: config,
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.firm_id)
      .select('settings')
      .single();

    if (error) throw error;

    // Log activity
    await supabase.rpc('log_activity', {
      p_firm_id: profile.firm_id,
      p_deal_id: null,
      p_user_id: user.id,
      p_type: 'settings_changed',
      p_description: 'Reminder configuration updated',
      p_metadata: { reminder_config: config },
    });

    return NextResponse.json(firm.settings.reminder_config);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid configuration', details: error.errors }, { status: 400 });
    }
    console.error('Update reminder config error:', error);
    return NextResponse.json({ error: 'Failed to update configuration' }, { status: 500 });
  }
}