'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function PortalAccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('portal_token');
  const [manualToken, setManualToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tokenToUse = manualToken.trim() || token;

    if (!tokenToUse) {
      setError('Please enter a portal token');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Validate token by calling the portal API
      const response = await fetch(`/api/portal/access`, {
        headers: {
          'Cookie': `portal_token=${tokenToUse}`,
        },
      });

      if (!response.ok) {
        throw new Error('Invalid or expired portal link');
      }

      // Store token in cookie and redirect
      document.cookie = `portal_token=${tokenToUse}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`;
      router.push('/portal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid portal link');
    } finally {
      setLoading(false);
    }
  };

  // Auto-submit if token is in URL
  // Note: middleware will handle the redirect and cookie setting

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-8">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-3xl" aria-hidden="true">🔄</span>
            <span className="font-bold text-2xl text-gray-900 dark:text-white">DoubleLoop</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Portal Access</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Enter your secure portal token to access your deal
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg text-sm mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="portal_token" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Portal Token
            </label>
            <input
              id="portal_token"
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Enter your portal token"
              autoComplete="off"
              required
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 font-mono text-sm"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              You should have received this via email from your broker
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !manualToken.trim()}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Verifying...
              </span>
            ) : (
              'Access Portal'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            Are you a broker?{' '}
            <Link href="/auth/signin" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
              Sign in to your dashboard
            </Link>
          </p>
        </div>

        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">How it works</h4>
          <ol className="text-sm text-gray-600 dark:text-gray-400 space-y-1 list-decimal list-inside">
            <li>Your broker sends you a secure portal link via email</li>
            <li>Click the link or copy the token from the email</li>
            <li>Enter the token here to access your deal</li>
            <li>Upload documents, view status, and communicate with your broker</li>
          </ol>
        </div>
      </div>
    </div>
  );
}