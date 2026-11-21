// Vitest setup file
import { vi } from 'vitest';

// Mock environment variables
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test_anon_key';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test_service_key';
process.env.RESEND_API_KEY = 're_test_key';
process.env.RESEND_WEBHOOK_SECRET = 'whsec_test';
process.env.RESEND_WEBHOOK_SIGNING_SECRET = 'whsec_signing_test_12345678901234567890123456789012';
process.env.CRON_SECRET = 'test_cron_secret';
process.env.NEXT_PUBLIC_APP_URL = 'https://test.example.com';
// NODE_ENV is read-only, set via cross-env in package.json test script instead

// Suppress console.error in tests unless needed
const originalError = console.error;
console.error = (...args) => {
  // Allow specific test-related errors through
  if (args[0] && typeof args[0] === 'string' && args[0].includes('Test')) {
    originalError.apply(console, args);
  }
};

// Mock Resend globally
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({
    emails: {
      send: vi.fn(),
    },
  })),
}));

// Mock Supabase SSR
vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
      update: vi.fn().mockResolvedValue({ data: null, error: null }),
      delete: vi.fn().mockResolvedValue({ data: null, error: null }),
      rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    })),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  })),
}));

// Mock next/server - Need to properly mock NextRequest
class MockHeaders extends Headers {
  constructor(init?: HeadersInit) {
    super(init);
  }
}

class MockNextRequest {
  public url: string;
  public method: string;
  public headers: Headers;
  public body: any;
  public nextUrl: URL;

  constructor(url: string, options: RequestInit = {}) {
    this.url = url;
    this.method = options.method || 'GET';
    this.headers = new MockHeaders(options.headers);
    this.body = options.body;
    this.nextUrl = new URL(url);
  }

  async text() {
    return typeof this.body === 'string' ? this.body : JSON.stringify(this.body);
  }

  async json() {
    const text = await this.text();
    return text ? JSON.parse(text) : {};
  }
}

vi.mock('next/server', () => ({
  NextRequest: MockNextRequest,
  NextResponse: {
    next: vi.fn(() => ({
      headers: new Headers(),
      cookies: {
        set: vi.fn(),
        get: vi.fn(),
        getAll: vi.fn(() => []),
        delete: vi.fn(),
      },
    })),
    redirect: vi.fn((url) => ({ status: 307, headers: new Headers({ location: url.toString() }) })),
    json: vi.fn((data, init) => new Response(JSON.stringify(data), init)),
  },
  headers: vi.fn(() => new Headers()),
}));