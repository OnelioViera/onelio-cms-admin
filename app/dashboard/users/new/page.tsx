// app/dashboard/users/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { userAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewUserPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'editor' | 'viewer'>('editor');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim() || !name.trim()) {
      setError('Email, password, and name are required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setIsLoading(true);
      await userAPI.createUser(user?.tenantId || '', {
        email,
        password,
        name,
        role,
      });
      router.push('/dashboard/users');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create user');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/dashboard/users">
        <Button variant="outline" className="border-slate-300">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Users
        </Button>
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Add New User</h1>
        <p className="text-gray-600 mt-2">Invite a team member to your workspace</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-lg text-red-900">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">User Information</CardTitle>
            <CardDescription>Basic details about the user</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-900">Name *</label>
              <Input
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 border-slate-300 focus:border-slate-500"
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-900">Email *</label>
              <Input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 border-slate-300 focus:border-slate-500"
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-900">Password *</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 border-slate-300 focus:border-slate-500"
                required
              />
              <p className="text-xs text-gray-600 mt-1">Minimum 6 characters</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">Role & Permissions</CardTitle>
            <CardDescription>Choose what this user can do</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer p-3 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                <input
                  type="radio"
                  name="role"
                  value="admin"
                  checked={role === 'admin'}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="mt-1"
                />
                <div>
                  <p className="font-semibold text-gray-900">👑 Admin</p>
                  <p className="text-sm text-gray-600">Full access to all features and settings</p>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer p-3 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                <input
                  type="radio"
                  name="role"
                  value="editor"
                  checked={role === 'editor'}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="mt-1"
                />
                <div>
                  <p className="font-semibold text-gray-900">✏️ Editor</p>
                  <p className="text-sm text-gray-600">Can create, edit, and publish content</p>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer p-3 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                <input
                  type="radio"
                  name="role"
                  value="viewer"
                  checked={role === 'viewer'}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="mt-1"
                />
                <div>
                  <p className="font-semibold text-gray-900">👁️ Viewer</p>
                  <p className="text-sm text-gray-600">Read-only access to content</p>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Link href="/dashboard/users" className="flex-1">
            <Button variant="outline" className="w-full border-slate-300">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white"
            disabled={isLoading}
          >
            {isLoading ? 'Creating...' : 'Create User'}
          </Button>
        </div>
      </form>
    </div>
  );
}

