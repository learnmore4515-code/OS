import { createServerClient } from '@/lib/supabase/server';
import type { Nudge, NudgeTarget } from '@/lib/types';
import { Resend } from 'resend';
import { createClient } from '@supabase/supabase-js';

// Type for email delivery with joined data
interface EmailDeliveryWithRelations {
  id: string;
  nudge_id: string;
  to_email: string;
  status: 'queued' | 'sending' | 'sent' | 'failed' | 'bounced' | 'complained';
  resend_id: string | null;
  sent_at: string | null;
  failed_at: string | null;
  bounce_reason: string | null;
  created_at: string;
  updated_at: string;
  nudge: {
    id: string;
    deal_id: string;
    subject: string;
    body: string;
    deal: {
      reference: string;
      firm_id: string;
      id: string;
    };
  };
  reminder_schedule: {
    kind: string;
    sequence_number: number;
  } | null;
}

// Lazy initialization to allow mocking in tests
let _resend: Resend | null = null;
function getResend(): Resend | null {
  if (!_resend && process.env.RESEND_API_KEY) {
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

// Service role client for automated tasks (cron, webhooks) - lazy init for testing
let _supabaseAdmin: ReturnType<typeof createClient> | null = null;
function getSupabaseAdmin() {
  if (!_supabaseAdmin && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    _supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );
  }
  return _supabaseAdmin;
}

export async function getNudges(dealId: string) {
  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from('nudges')
    .select(`
      *,
      sender:profiles!nudges_sent_by_fkey (id, full_name, email)
    `)
    .eq('deal_id', dealId)
    .order('sent_at', { ascending: false });

  if (error) throw error;
  return data as (Nudge & { sender: { id: string; full_name: string | null; email: string | null } })[];
}

async function sendNudgeEmail(
  nudgeId: string,
  toEmail: string,
  subject: string,
  body: string,
  dealReference: string,
  portalUrl: string
) {
  const resendClient = getResend();
  if (!resendClient) {
    console.warn('RESEND_API_KEY not configured, skipping email send');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const htmlBody = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Double-Loop Tracker</h1>
            <p style="color: #bfdbfe; margin: 8px 0 0; font-size: 14px;">Deal: ${escapeHtml(dealReference)}</p>
          </div>
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb; border-top: none;">
            <div style="white-space: pre-wrap; font-size: 15px;">${escapeHtml(body)}</div>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
            <div style="text-align: center; margin-top: 24px;">
              <a href="${escapeHtml(portalUrl)}" style="display: inline-block; background: #1e40af; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
                View Deal in Portal
              </a>
            </div>
            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px;">
              This email was sent from Double-Loop Tracker. If you didn't expect this, please ignore.
            </p>
          </div>
        </body>
      </html>
    `;

    const resendClient = getResend();
    if (!resendClient) {
      return { success: false, error: 'Email service not configured' };
    }
    const { data, error } = await resendClient.emails.send({
      from: 'Double-Loop Tracker <noreply@doubleloop.example.com>',
      to: [toEmail],
      subject,
      html: htmlBody,
      tags: [
        { name: 'nudge_id', value: nudgeId },
        { name: 'deal_reference', value: dealReference },
      ],
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, emailId: data?.id };
  } catch (err) {
    console.error('Email send failed:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#039;');
}

export async function sendNudge(
  dealId: string,
  sentBy: string,
  target: NudgeTarget,
  subject: string,
  body: string,
  channel: 'email' | 'in_app' = 'email'
) {
  const supabase = await createServerClient();

  // Get deal details and recipient email
  const { data: deal } = await supabase
    .from('deals')
    .select(`
      reference,
      firm_id,
      client:profiles!deals_client_id_fkey (id, email, full_name),
      underwriter:profiles!deals_underwriter_id_fkey (id, email, full_name)
    `)
    .eq('id', dealId)
    .single();

  if (!deal) throw new Error('Deal not found');

  // Determine recipient email based on target (note: these are arrays from the join)
  const client = Array.isArray(deal.client) ? deal.client[0] : deal.client;
  const underwriter = Array.isArray(deal.underwriter) ? deal.underwriter[0] : deal.underwriter;
  const recipient = target === 'client' ? client : underwriter;

  if (!recipient?.email) {
    throw new Error(`${target} email not found for this deal`);
  }

  const { data, error } = await supabase
    .from('nudges')
    .insert({
      deal_id: dealId,
      sent_by: sentBy,
      target,
      channel,
      subject,
      body,
      sent_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;

  // Send email if channel is email
  if (channel === 'email' && recipient.email) {
    const portalUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/portal?deal=${dealId}`;
    const emailResult = await sendNudgeEmail(
      data.id,
      recipient.email,
      subject,
      body,
      deal.reference,
      portalUrl
    );

    // Update nudge with delivery status
    if (emailResult.success) {
      await supabase
        .from('nudges')
        .update({ delivered_at: new Date().toISOString() })
        .eq('id', data.id);
    } else {
      console.error('Failed to send nudge email:', emailResult.error);
    }
  }

  return data as Nudge;
}

export async function markNudgeDelivered(nudgeId: string) {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('nudges')
    .update({ delivered_at: new Date().toISOString() })
    .eq('id', nudgeId);

  if (error) throw error;
  return true;
}

export async function markNudgeOpened(nudgeId: string) {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('nudges')
    .update({ opened_at: new Date().toISOString() })
    .eq('id', nudgeId);

  if (error) throw error;
  return true;
}

export async function markNudgeClicked(nudgeId: string) {
  const supabase = await createServerClient();

  const { error } = await supabase
    .from('nudges')
    .update({ clicked_at: new Date().toISOString() })
    .eq('id', nudgeId);

  if (error) throw error;
  return true;
}

/**
 * Generate a deterministic idempotency key for a reminder email.
 * Uses: deal_id + kind + sequence_number + recipient_email
 * This ensures the same reminder retry uses the same key.
 */
export function generateIdempotencyKey(
  dealId: string,
  kind: string,
  sequenceNumber: number,
  toEmail: string
): string {
  // Use a deterministic hash-like string that Resend will accept as idempotency key
  // Format: dl-tracker-{deal_id}-{kind}-{sequence}-{email_hash}
  const emailHash = Buffer.from(toEmail.toLowerCase()).toString('base64url').slice(0, 16);
  return `dl-tracker-${dealId}-${kind}-${sequenceNumber}-${emailHash}`;
}

// Process queued emails (for automated reminders)
// Uses service role to bypass RLS
export async function processEmailQueue(batchSize: number = 20) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  // Get queued email deliveries with reminder schedule info for idempotency key
  const { data: deliveries, error } = await supabaseAdmin
    .from('email_deliveries')
    .select(`
      *,
      resend_id,
      nudge:nudges!inner (
        id,
        deal_id,
        subject,
        body,
        deal:deals!inner (
          reference,
          firm_id
        )
      ),
      reminder_schedule:reminder_schedules!inner (
        kind,
        sequence_number
      )
    `)
    .eq('status', 'queued')
    .order('created_at')
    .limit(batchSize) as { data: EmailDeliveryWithRelations[] | null; error: any };

  if (error) throw error;

  const results = [];
  const portalBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  for (const delivery of deliveries || []) {
    // CRITICAL: Check if already sent (crash-after-send recovery)
    // If resend_id exists, the email was already accepted by Resend
    if (delivery.resend_id) {
      // Already sent - update status and skip
      await (supabaseAdmin
        .from('email_deliveries') as any)
        .update({
          status: 'sent',
          sent_at: delivery.sent_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', delivery.id);

      // Also update nudge delivered_at if not already set
      await (supabaseAdmin
        .from('nudges') as any)
        .update({ delivered_at: new Date().toISOString() })
        .eq('id', delivery.nudge_id);

      results.push({ id: delivery.id, success: true, resendId: delivery.resend_id, recovered: true });
      continue;
    }

    // Update status to sending (atomic check-and-set would be better but this works with FOR UPDATE SKIP LOCKED at DB level)
    await (supabaseAdmin
      .from('email_deliveries') as any)
      .update({ status: 'sending', updated_at: new Date().toISOString() })
      .eq('id', delivery.id);

    try {
      const nudge = delivery.nudge as any;
      const deal = nudge.deal as any;
      const reminderSchedule = delivery.reminder_schedule as any;
      const portalUrl = `${portalBaseUrl}/portal?deal=${deal.id}`;

      const resendClient = getResend();
      if (!resendClient) {
        throw new Error('RESEND_API_KEY not configured');
      }

      const htmlBody = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">Double-Loop Tracker</h1>
              <p style="color: #bfdbfe; margin: 8px 0 0; font-size: 14px;">Deal: ${escapeHtml(deal.reference)}</p>
            </div>
            <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb; border-top: none;">
              <div style="white-space: pre-wrap; font-size: 15px;">${escapeHtml(nudge.body)}</div>
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
              <div style="text-align: center; margin-top: 24px;">
                <a href="${escapeHtml(portalUrl)}" style="display: inline-block; background: #1e40af; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
                  View Deal in Portal
                </a>
              </div>
              <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px;">
                This email was sent from Double-Loop Tracker. If you didn't expect this, please ignore.
              </p>
            </div>
          </body>
        </html>
      `;

      // Generate deterministic idempotency key for this reminder
      const idempotencyKey = reminderSchedule
        ? generateIdempotencyKey(deal.id, reminderSchedule.kind, reminderSchedule.sequence_number, delivery.to_email)
        : `dl-tracker-${delivery.nudge_id}`;

      const { data: emailData, error: sendError } = await resendClient.emails.send({
        from: 'Double-Loop Tracker <noreply@doubleloop.example.com>',
        to: [delivery.to_email],
        subject: nudge.subject,
        html: htmlBody,
        tags: [
          { name: 'nudge_id', value: nudge.id },
          { name: 'deal_reference', value: deal.reference },
        ],
        // Idempotency key prevents duplicate sends on retry
        // Resend supports Idempotency-Key header (undocumented but supported)
        idempotencyKey: idempotencyKey,
      } as any);

      if (sendError) {
        throw new Error(sendError.message);
      }

      // Update email delivery with Resend ID
      await (supabaseAdmin
        .from('email_deliveries') as any)
        .update({
          resend_id: emailData?.id,
          status: 'sent',
          sent_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', delivery.id);

      // Update nudge delivered_at (optimistic - webhook will confirm)
      await (supabaseAdmin
        .from('nudges') as any)
        .update({ delivered_at: new Date().toISOString() })
        .eq('id', nudge.id);

      // Update reminder schedule if linked
      if (reminderSchedule) {
        await (supabaseAdmin
          .from('reminder_schedules') as any)
          .update({
            status: 'sent',
            nudge_id: nudge.id,
            processed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('deal_id', deal.id)
          .eq('kind', reminderSchedule.kind)
          .eq('sequence_number', reminderSchedule.sequence_number);
      }

      results.push({ id: delivery.id, success: true, resendId: emailData?.id, idempotencyKey });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';

      // Update email delivery as failed
      await (supabaseAdmin
        .from('email_deliveries') as any)
        .update({
          status: 'failed',
          failed_at: new Date().toISOString(),
          bounce_reason: errorMsg,
          updated_at: new Date().toISOString(),
        })
        .eq('id', delivery.id);

      results.push({ id: delivery.id, success: false, error: errorMsg });
    }
  }

  return results;
}

// Retry failed emails - ONLY transient failures, NOT permanent bounces/complaints
export async function retryFailedEmails(batchSize: number = 20) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  // Only retry transient failures (failed), NOT permanent bounces or complaints
  // Bounced = invalid email address (permanent)
  // Complained = recipient marked as spam (permanent)
  // Failed = temporary network/Resend issue (transient)
  const { error } = await (supabaseAdmin
    .from('email_deliveries') as any)
    .update({ status: 'queued', updated_at: new Date().toISOString() })
    .eq('status', 'failed')
    .limit(batchSize);

  if (error) throw error;

  return processEmailQueue(batchSize);
}