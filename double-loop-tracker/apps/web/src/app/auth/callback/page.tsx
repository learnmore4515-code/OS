'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const supabase = createClient();

  useEffect(() => {
    const handleAuth = async () => {
      const { error } = await supabase.auth.getSession();
      if (error) {
        console.error('Auth callback error:', error);
        router.push(`/auth/signin?error=${encodeURIComponent(error.message)}`);
        return;
      }
      router.push(redirect);
    };

    handleAuth();
  }, [router, redirect, supabase]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-8 text-center">
        <div className="text-4xl mb-4" aria-hidden="true">🔄</div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Completing sign in...</h1>
        <p className="text-gray-500 dark:text-gray-400">Please wait while we verify your session.</p>
        <div className="mt-6 animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    </div>
  );
}