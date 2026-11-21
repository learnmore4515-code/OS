import { createServerClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { processEmailQueue } from '@/lib/api/nudges';

/**
 * Combined cron endpoint that:
 * 1. Calls process_due_reminders() to create due reminder records (nudge + email_deliveries with status='queued')
 * 2. Calls processEmailQueue() to send queued emails through Resend
 *
 * Protected by CRON_SECRET Bearer token.
 * Runs via Vercel Cron (vercel.json) every 5 minutes.
 */
export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = await createServerClient();

  try {
    // Step 1: Process due reminders - creates nudges and email_deliveries with status='queued'
    const { data: remindersProcessed, error: remindersError } = await supabase.rpc('process_due_reminders', {
      p_batch_size: 50,
    });

    if (remindersError) {
      console.error('process_due_reminders error:', remindersError);
      return NextResponse.json(
        { error: 'Failed to process due reminders', details: remindersError.message },
        { status: 500 }
      );
    }

    // Step 2: Process email queue - sends queued emails via Resend
    const emailResults = await processEmailQueue(50);

    const sentCount = emailResults.filter(r => r.success).length;
    const failedCount = emailResults.filter(r => !r.success).length;

    return NextResponse.json({
      success: true,
      remindersProcessed: remindersProcessed || 0,
      emailsSent: sentCount,
      emailsFailed: failedCount,
      emailResults,
    });
  } catch (err) {
    console.error('Cron process-email-queue error:', err);
    return NextResponse.json(
      { error: 'Internal server error', details: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    );
  }
}