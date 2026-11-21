import { createServerClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  // Verify cron secret
  const cronSecret = req.headers.get('authorization')?.replace('Bearer ', '');
  const expectedSecret = process.env.CRON_SECRET;

  if (!expectedSecret || cronSecret !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createServerClient();

  try {
    // Call the database function to process due reminders
    const { data, error } = await supabase.rpc('process_due_reminders', {
      p_batch_size: 50,
    });

    if (error) {
      console.error('process_due_reminders error:', error);
      return NextResponse.json({ error: 'Failed to process reminders' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      processed: data,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Cron endpoint error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Also support POST for Vercel Cron
export async function POST(req: NextRequest) {
  return GET(req);
}