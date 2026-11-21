import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock types
interface MockSupabaseAdmin {
  from: ReturnType<typeof vi.fn>;
  select: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  in: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  limit: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  insert: ReturnType<typeof vi.fn>;
  rpc: ReturnType<typeof vi.fn>;
}

// Use vi.hoisted to ensure mocks are set up before module imports
const { mockResendSend, mockSupabaseAdmin } = vi.hoisted(() => {
  const mockResendSend = vi.fn();
  const mockSupabaseAdmin: MockSupabaseAdmin = {
    from: vi.fn(() => mockSupabaseAdmin),
    select: vi.fn(() => mockSupabaseAdmin),
    eq: vi.fn(() => mockSupabaseAdmin),
    in: vi.fn(() => mockSupabaseAdmin),
    order: vi.fn(() => mockSupabaseAdmin),
    limit: vi.fn(() => mockSupabaseAdmin),
    single: vi.fn(() => mockSupabaseAdmin),
    update: vi.fn(() => mockSupabaseAdmin),
    insert: vi.fn(() => mockSupabaseAdmin),
    rpc: vi.fn(() => mockSupabaseAdmin),
  };
  return { mockResendSend, mockSupabaseAdmin };
});

// Mock Resend
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({
    emails: {
      send: mockResendSend,
    },
  })),
}));

// Mock Supabase
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => mockSupabaseAdmin),
}));

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn(() => mockSupabaseAdmin),
}));

// Import after mocks
import { processEmailQueue, retryFailedEmails, generateIdempotencyKey } from '@/lib/api/nudges';

describe('Email Queue Processing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = 'test_key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test_service_key';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
    process.env.NEXT_PUBLIC_APP_URL = 'https://test.example.com';
  });

  afterEach(() => {
    delete process.env.RESEND_API_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_APP_URL;
  });

  it('should process queued emails and send via Resend', async () => {
    const mockDelivery = {
      id: 'delivery-1',
      to_email: 'client@example.com',
      nudge: {
        id: 'nudge-1',
        subject: 'Test Reminder',
        body: 'Please upload documents',
        deal: {
          id: 'deal-1',
          reference: 'DL-001',
          firm_id: 'firm-1',
        },
      },
      reminder_schedule: {
        kind: 'client_documents',
        sequence_number: 1,
      },
      resend_id: null,
    };

    // Mock the chain: from().select().eq().order().limit()
    mockSupabaseAdmin.limit.mockResolvedValueOnce({ data: [mockDelivery], error: null });

    mockResendSend.mockResolvedValueOnce({
      data: { id: 'resend-123' },
      error: null,
    });

    // Mock update calls
    mockSupabaseAdmin.update.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.eq.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.single.mockResolvedValueOnce({ error: null });

    const results = await processEmailQueue(10);

    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(true);
    expect(results[0].resendId).toBe('resend-123');
    expect(mockResendSend).toHaveBeenCalledWith(expect.objectContaining({
      to: ['client@example.com'],
      subject: 'Test Reminder',
      idempotencyKey: expect.stringMatching(/^dl-tracker-deal-1-client_documents-1-/),
    }));
  });

  it('should skip already-sent emails (crash-after-send recovery)', async () => {
    const mockDelivery = {
      id: 'delivery-1',
      to_email: 'client@example.com',
      resend_id: 'resend-existing-123', // Already has resend_id
      nudge: {
        id: 'nudge-1',
        subject: 'Test Reminder',
        body: 'Please upload documents',
        deal: {
          id: 'deal-1',
          reference: 'DL-001',
          firm_id: 'firm-1',
        },
      },
      reminder_schedule: {
        kind: 'client_documents',
        sequence_number: 1,
      },
    };

    mockSupabaseAdmin.limit.mockResolvedValueOnce({ data: [mockDelivery], error: null });

    mockSupabaseAdmin.update.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.eq.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.single.mockResolvedValueOnce({ error: null });

    const results = await processEmailQueue(10);

    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(true);
    expect(results[0].recovered).toBe(true);
    expect(results[0].resendId).toBe('resend-existing-123');
    // Resend should NOT be called again
    expect(mockResendSend).not.toHaveBeenCalled();
  });

  it('should generate deterministic idempotency keys', () => {
    const key1 = generateIdempotencyKey('deal-1', 'client_documents', 1, 'client@example.com');
    const key2 = generateIdempotencyKey('deal-1', 'client_documents', 1, 'client@example.com');
    const key3 = generateIdempotencyKey('deal-1', 'client_documents', 2, 'client@example.com');
    const key4 = generateIdempotencyKey('deal-1', 'underwriter_followup', 1, 'underwriter@example.com');

    expect(key1).toBe(key2); // Same inputs = same key
    expect(key1).not.toBe(key3); // Different sequence = different key
    expect(key1).not.toBe(key4); // Different kind/email = different key
    expect(key1).toMatch(/^dl-tracker-deal-1-client_documents-1-/);
  });

  it('should handle Resend errors gracefully', async () => {
    const mockDelivery = {
      id: 'delivery-1',
      to_email: 'client@example.com',
      nudge: {
        id: 'nudge-1',
        subject: 'Test Reminder',
        body: 'Please upload documents',
        deal: {
          id: 'deal-1',
          reference: 'DL-001',
          firm_id: 'firm-1',
        },
      },
      reminder_schedule: {
        kind: 'client_documents',
        sequence_number: 1,
      },
      resend_id: null,
    };

    mockSupabaseAdmin.limit.mockResolvedValueOnce({ data: [mockDelivery], error: null });

    mockResendSend.mockResolvedValueOnce({
      data: null,
      error: { message: 'Rate limited' },
    });

    mockSupabaseAdmin.update.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.eq.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.single.mockResolvedValueOnce({ error: null });

    const results = await processEmailQueue(10);

    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(false);
    expect(results[0].error).toBe('Rate limited');
  });
});

describe('Retry Failed Emails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = 'test_key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'test_service_key';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
  });

  afterEach(() => {
    delete process.env.RESEND_API_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  });

  it('should only retry failed (transient) emails, not bounced or complained', async () => {
    mockSupabaseAdmin.update.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.eq.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.limit.mockReturnValueOnce(mockSupabaseAdmin);
    mockSupabaseAdmin.single.mockResolvedValueOnce({ error: null });

    // Mock processEmailQueue to track what gets retried
    mockSupabaseAdmin.limit.mockResolvedValueOnce({ data: [], error: null });

    await retryFailedEmails(10);

    // Verify update was called with only 'failed' status, not 'bounced' or 'complained'
    expect(mockSupabaseAdmin.update).toHaveBeenCalledWith({
      status: 'queued',
      updated_at: expect.any(String),
    });
    // The retry function calls eq('status', 'failed') then processEmailQueue calls eq('status', 'queued')
    // So we expect at least one call with 'failed'
    const eqCalls = mockSupabaseAdmin.eq.mock.calls as Array<[string, string]>;
    const failedCalls = eqCalls.filter(call => call[0] === 'status' && call[1] === 'failed');
    expect(failedCalls).toHaveLength(1);
    // Should NOT have been called with 'bounced' or 'complained'
    const bouncedCalls = eqCalls.filter(call => call[0] === 'status' && (call[1] === 'bounced' || call[1] === 'complained'));
    expect(bouncedCalls).toHaveLength(0);
  });
});