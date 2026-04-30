'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginRoleSelect() {
  const router = useRouter();
  const [mode, setMode] = useState('signin'); // 'signin' | 'register'

  const handleRoleSelect = (role) => {
    if (mode === 'register') {
      router.push(`/login/register?role=${role}`);
    } else {
      router.push(`/login/credentials?role=${role}`);
    }
  };

  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-zinc-50 px-4 dark:bg-black">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {/* Mode toggle */}
        <div className="mb-8 flex rounded-lg border border-zinc-200 p-1 dark:border-zinc-700">
          <button
            onClick={() => setMode('signin')}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              mode === 'signin'
                ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
              mode === 'register'
                ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            Register
          </button>
        </div>

        <h1 className="mb-2 text-center text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {mode === 'signin' ? 'Welcome back' : 'Create account'}
        </h1>
        <p className="mb-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {mode === 'signin' ? 'Continue as…' : 'Register as…'}
        </p>

        <div className="flex flex-col gap-4">
          <button
            onClick={() => handleRoleSelect('author')}
            className="flex w-full flex-col items-start gap-1 rounded-xl border border-zinc-200 px-5 py-4 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
          >
            <span className="text-base font-medium text-zinc-900 dark:text-zinc-50">
              Author
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Write and publish articles
            </span>
          </button>

          <button
            onClick={() => handleRoleSelect('reader')}
            className="flex w-full flex-col items-start gap-1 rounded-xl border border-zinc-200 px-5 py-4 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
          >
            <span className="text-base font-medium text-zinc-900 dark:text-zinc-50">
              Reader
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Browse and read articles
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
