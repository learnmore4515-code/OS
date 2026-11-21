import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock Supabase
interface MockSupabase {
  from: ReturnType<typeof vi.fn>;
  select: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  in: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  limit: ReturnType<typeof vi.fn>;
  single: ReturnType<typeof vi.fn>;
  rpc: ReturnType<typeof vi.fn>;
}

const mockSupabase: MockSupabase = {
  from: vi.fn(() => mockSupabase),
  select: vi.fn(() => mockSupabase),
  eq: vi.fn(() => mockSupabase),
  in: vi.fn(() => mockSupabase),
  order: vi.fn(() => mockSupabase),
  limit: vi.fn(() => mockSupabase),
  single: vi.fn(() => mockSupabase),
  rpc: vi.fn(() => mockSupabase),
};

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn(() => mockSupabase),
}));

// Mock processEmailQueue
const mockProcessEmailQueue = vi.fn<Promise<any>, [number]>();
vi.mock('@/lib/api/nudges', () => ({
  processEmailQueue: mockProcessEmailQueue,
}));

import { NextRequest } from 'next/server';

describe('Cron Endpoint - /api/cron/process-email-queue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CRON_SECRET = 'test_cron_secret';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test_key';
  });

  afterEach(() => {
    delete process.env.CRON_SECRET;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  function createRequest(authHeader?: string) {
    const headers = new Headers();
    if (authHeader) {
      headers.set('authorization', authHeader);
    }
    return new NextRequest('https://test.com/api/cron/process-email-queue', {
      method: 'GET',
      headers,
    });
  }

  it('should reject requests without valid CRON_SECRET', async () => {
    const req = createRequest('Bearer wrong_secret');

    const { GET } = await import('@/app/api/cron/process-email-queue/route');
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });

  it('should reject requests without authorization header', async () => {
    const req = createRequest();

    const { GET } = await import('@/app/api/cron/process-email-queue/route');
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });

  it('should process reminders and email queue with valid secret', async () => {
    mockSupabase.rpc.mockResolvedValue({ data: 2, error: null });
    mockProcessEmailQueue.mockResolvedValue([
      { id: 'delivery-1', success: true, resendId: 'resend_123' },
      { id: 'delivery-2', success: false, error: 'Rate limited' },
    ]);

    const req = createRequest('Bearer test_cron_secret');

    const { GET } = await import('@/app/api/cron/process-email-queue/route');
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.remindersProcessed).toBe(2);
    expect(data.emailsSent).toBe(1);
    expect(data.emailsFailed).toBe(1);
    expect(mockSupabase.rpc).toHaveBeenCalledWith('process_due_reminders', { p_batch_size: 50 });
    expect(mockProcessEmailQueue).toHaveBeenCalledWith(50);
  });

  it('should handle process_due_reminders error', async () => {
    mockSupabase.rpc.mockResolvedValue({ data: null, error: { message: 'Function error' } });

    const req = createRequest('Bearer test_cron_secret');

    const { GET } = await import('@/app/api/cron/process-email-queue/route');
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('Failed to process due reminders');
    expect(data.details).toBe('Function error');
  });

  it('should handle processEmailQueue error', async () => {
    mockSupabase.rpc.mockResolvedValue({ data: 1, error: null });
    mockProcessEmailQueue.mockRejectedValue(new Error('Queue processing failed'));

    const req = createRequest('Bearer test_cron_secret');

    const { GET } = await import('@/app/api/cron/process-email-queue/route');
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('Internal server error');
    expect(data.details).toBe('Queue processing failed');
  });
});