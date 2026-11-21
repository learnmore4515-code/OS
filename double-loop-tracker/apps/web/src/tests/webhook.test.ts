import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import crypto from 'crypto';
import { NextRequest } from 'next/server';

// Mock Supabase
interface MockSupabase {
  from: ReturnType<typeof vi.fn>;
  select: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  rpc: ReturnType<typeof vi.fn>;
}

const mockSupabase: MockSupabase = {
  from: vi.fn(() => mockSupabase),
  select: vi.fn(() => mockSupabase),
  eq: vi.fn(() => mockSupabase),
  single: vi.fn(() => mockSupabase),
  insert: vi.fn(() => mockSupabase),
  rpc: vi.fn(() => mockSupabase),
};

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn(() => mockSupabase),
}));

describe('Resend Webhook HMAC Verification', () => {
  const signingSecret = 'test_signing_secret_12345678901234567890123456789012';

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_WEBHOOK_SIGNING_SECRET = signingSecret;

    // Mock no existing webhook event (for idempotency)
    mockSupabase.single.mockResolvedValue({ data: null, error: { code: 'PGRST116' } });
    mockSupabase.insert.mockResolvedValue({ error: null });
    mockSupabase.rpc.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    delete process.env.RESEND_WEBHOOK_SIGNING_SECRET;
  });

  function createValidWebhook(payload: object, timestamp?: number): { headers: Headers; body: string } {
    const ts = timestamp || Math.floor(Date.now() / 1000);
    const body = JSON.stringify(payload);
    const signature = crypto
      .createHmac('sha256', signingSecret)
      .update(`${ts}.${body}`)
      .digest('base64');

    const headers = new Headers();
    headers.set('svix-id', 'msg_123');
    headers.set('svix-timestamp', ts.toString());
    headers.set('svix-signature', `v1,${signature}`);

    return { headers, body };
  }

  function createRequest(headers: Headers, body: string) {
    return new NextRequest('https://test.com/api/webhooks/resend', {
      method: 'POST',
      headers,
      body,
    });
  }

  it('should accept valid webhook with correct signature', async () => {
    const { headers, body } = createValidWebhook({
      type: 'email.sent',
      data: { email_id: 'resend_123', to: ['test@example.com'] },
    });

    const req = createRequest(headers, body);

    const { POST } = await import('@/app/api/webhooks/resend/route');
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(mockSupabase.insert).toHaveBeenCalled();
    expect(mockSupabase.rpc).toHaveBeenCalled();
  });

  it('should reject webhook with invalid signature', async () => {
    const { headers, body } = createValidWebhook({
      type: 'email.sent',
      data: { email_id: 'resend_123' },
    });
    // Corrupt the signature
    headers.set('svix-signature', 'v1,invalidsignature');

    const req = createRequest(headers, body);

    const { POST } = await import('@/app/api/webhooks/resend/route');
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Invalid webhook signature');
  });

  it('should reject webhook with missing Svix headers', async () => {
    const headers = new Headers();
    headers.set('svix-id', 'msg_123');
    // Missing svix-timestamp and svix-signature

    const req = createRequest(headers, JSON.stringify({ type: 'email.sent' }));

    const { POST } = await import('@/app/api/webhooks/resend/route');
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Invalid webhook signature');
  });

  it('should reject webhook with expired timestamp (replay protection)', async () => {
    const oldTimestamp = Math.floor(Date.now() / 1000) - 600; // 10 minutes ago
    const { headers, body } = createValidWebhook({
      type: 'email.sent',
      data: { email_id: 'resend_123' },
    }, oldTimestamp);

    const req = createRequest(headers, body);

    const { POST } = await import('@/app/api/webhooks/resend/route');
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Webhook timestamp expired');
  });

  it('should reject duplicate webhook events (idempotency)', async () => {
    const { headers, body } = createValidWebhook({
      type: 'email.sent',
      data: { email_id: 'resend_123' },
    });

    // Mock existing webhook event
    mockSupabase.single.mockResolvedValue({ data: { id: 'existing-event' }, error: null });

    const req = createRequest(headers, body);

    const { POST } = await import('@/app/api/webhooks/resend/route');
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.duplicate).toBe(true);
    // Should not call rpc for duplicate
    expect(mockSupabase.rpc).not.toHaveBeenCalled();
  });

  it('should handle both Resend payload formats', async () => {
    // Format 1: { type, data }
    const { headers: h1, body: b1 } = createValidWebhook({
      type: 'email.delivered',
      data: { email_id: 'resend_123' },
    });

    const req1 = createRequest(h1, b1);

    const { POST } = await import('@/app/api/webhooks/resend/route');
    const response1 = await POST(req1);
    expect(response1.status).toBe(200);

    // Format 2: { event_type, payload }
    vi.clearAllMocks();
    mockSupabase.single.mockResolvedValue({ data: null, error: { code: 'PGRST116' } });
    mockSupabase.insert.mockResolvedValue({ error: null });
    mockSupabase.rpc.mockResolvedValue({ error: null });

    const { headers: h2, body: b2 } = createValidWebhook({
      event_type: 'email.bounced',
      payload: { email_id: 'resend_456', bounce_type: 'hard', bounce_reason: 'Invalid email' },
    });

    const req2 = createRequest(h2, b2);

    const response2 = await POST(req2);
    expect(response2.status).toBe(200);
  });
});