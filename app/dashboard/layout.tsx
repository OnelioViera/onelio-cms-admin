// app/dashboard/layout.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, token, logout } = useAuthStore();

  useEffect(() => {
    if (!user || !token) {
      router.push('/');
    }
  }, [user, token, router]);

  if (!user || !token) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-amber-600">Onelio CMS</h1>
          <p className="text-sm text-gray-600 mt-1">Admin Dashboard</p>
        </div>

        <nav className="flex-1 mt-8 px-4 space-y-2">
          <Link href="/dashboard">
            <Button variant="ghost" className="w-full justify-start hover:bg-slate-50">
              📊 Dashboard
            </Button>
          </Link>
          <Link href="/dashboard/schemas">
            <Button variant="ghost" className="w-full justify-start hover:bg-slate-50">
              📋 Content Types
            </Button>
          </Link>
          <Link href="/dashboard/content">
            <Button variant="ghost" className="w-full justify-start hover:bg-slate-50">
              📝 Content
            </Button>
          </Link>
          <Link href="/dashboard/users">
            <Button variant="ghost" className="w-full justify-start hover:bg-slate-50">
              👥 Users
            </Button>
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-xs font-semibold text-gray-700">Logged in as:</p>
            <p className="text-sm font-medium text-gray-900 mt-1">{user.name}</p>
            <p className="text-xs text-gray-600">{user.email}</p>
            <p className="text-xs text-amber-600 font-semibold mt-2 uppercase">
              {user.role}
            </p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full border-amber-300 hover:bg-amber-50"
          >
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

