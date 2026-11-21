import { createServerClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

/**
 * Resend webhook handler with proper HMAC verification (Svix format)
 *
 * Resend sends these headers:
 * - svix-id: unique message identifier
 * - svix-timestamp: Unix timestamp (seconds)
 * - svix-signature: base64 encoded HMAC-SHA256 signature
 *
 * Verification:
 * 1. Get the raw request body
 * 2. Compute HMAC-SHA256 of `${timestamp}.${body}` using webhook signing secret
 * 3. Compare with svix-signature (base64 decoded)
 * 4. Check timestamp is within 5 minutes (replay protection)
 * 5. Ensure svix-id hasn't been processed before (idempotency)
 */

export async function POST(req: NextRequest) {
  const signingSecret = process.env.RESEND_WEBHOOK_SIGNING_SECRET;

  if (!signingSecret) {
    console.error('RESEND_WEBHOOK_SIGNING_SECRET not configured');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
  }

  // Get Svix headers
  const svixId = req.headers.get('svix-id');
  const svixTimestamp = req.headers.get('svix-timestamp');
  const svixSignature = req.headers.get('svix-signature');

  if (!svixId || !svixTimestamp || !svixSignature) {
    console.warn('Missing Svix headers', { svixId: !!svixId, svixTimestamp: !!svixTimestamp, svixSignature: !!svixSignature });
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  // Get raw body for HMAC verification
  const rawBody = await req.text();

  // Verify timestamp freshness (5 minute window for replay protection)
  const timestamp = parseInt(svixTimestamp, 10);
  const now = Math.floor(Date.now() / 1000);
  if (isNaN(timestamp) || Math.abs(now - timestamp) > 300) {
    console.warn('Webhook timestamp out of range', { timestamp, now, diff: Math.abs(now - timestamp) });
    return NextResponse.json({ error: 'Webhook timestamp expired' }, { status: 401 });
  }

  // Verify HMAC signature
  const expectedSignature = crypto
    .createHmac('sha256', signingSecret)
    .update(`${svixTimestamp}.${rawBody}`)
    .digest('base64');

  // Svix sends signature as base64, but may include version prefix like "v1,"
  const providedSignature = svixSignature.split(',').pop()?.trim() || svixSignature;

  // Constant-time comparison
  const providedBuffer = Buffer.from(providedSignature, 'base64');
  const expectedBuffer = Buffer.from(expectedSignature, 'base64');

  if (providedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
    console.warn('Invalid webhook signature', { svixId });
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  // Check for duplicate webhook events (idempotency via svix-id)
  const supabase = await createServerClient();
  const { data: existingEvent } = await supabase
    .from('webhook_events')
    .select('id')
    .eq('svix_id', svixId)
    .single();

  if (existingEvent) {
    // Duplicate webhook - acknowledge but don't process again
    console.log('Duplicate webhook event ignored', { svixId });
    return NextResponse.json({ success: true, duplicate: true });
  }

  try {
    const payload = JSON.parse(rawBody);

    // Resend webhook format:
    // { "type": "email.sent", "data": { "email_id": "xxx", ... } }
    // or: { "event_type": "email.delivered", "payload": { ... } }
    const eventType = payload.type || payload.event_type;
    const eventData = payload.data || payload.payload || payload;

    if (!eventType) {
      console.warn('Resend webhook missing event type:', payload);
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // Record webhook event for idempotency
    await supabase
      .from('webhook_events')
      .insert({
        svix_id: svixId,
        event_type: eventType,
        payload: eventData,
        processed_at: new Date().toISOString(),
      });

    // Call the database function to handle the webhook
    const { error } = await supabase.rpc('handle_resend_webhook', {
      p_event_type: eventType,
      p_payload: eventData,
    });

    if (error) {
      console.error('handle_resend_webhook error:', error);
      return NextResponse.json({ error: 'Failed to process webhook' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Resend webhook error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}