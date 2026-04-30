'use client';

import { useAuthenticator } from '@aws-amplify/ui-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-bold">
            News Reader
          </Link>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-blue-200 transition">
              Home
            </Link>
            <Link href="/reader" className="hover:text-blue-200 transition">
              Reader
            </Link>
            {user && (
              <Link href="/author/submit" className="hover:text-blue-200 transition">
                Submit News
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm">{user.signInDetails?.loginId || user.username}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="bg-blue-800 hover:bg-blue-700 px-4 py-2 rounded transition"
            >
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
