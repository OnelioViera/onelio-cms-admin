// app/dashboard/users/[id]/edit/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { userAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface User {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  isActive: boolean;
}

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const { user: currentUser } = useAuthStore();
  const userId = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'editor' | 'viewer'>('editor');
  const [isActive, setIsActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const response = await userAPI.getUser(currentUser?.tenantId || '', userId);
      const userData = response.data.data;
      setUser(userData);
      setName(userData.name);
      setRole(userData.role);
      setIsActive(userData.isActive);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      setIsSaving(true);
      await userAPI.updateUser(currentUser?.tenantId || '', userId, {
        name,
        role,
        isActive,
      });
      router.push('/dashboard/users');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update user');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Loading user...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <Link href="/dashboard/users">
          <Button variant="outline" className="border-slate-300">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Users
          </Button>
        </Link>
        <Card className="border-red-300">
          <CardContent className="pt-6">
            <p className="text-red-900">User not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isCurrentUser = user._id === currentUser?.id;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/users">
        <Button variant="outline" className="border-slate-300">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Users
        </Button>
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Edit User</h1>
        <p className="text-gray-600 mt-2">{user.email}</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-lg text-red-900">
          {error}
        </div>
      )}

      {isCurrentUser && (
        <div className="p-4 bg-blue-50 border border-blue-300 rounded-lg text-blue-900">
          ℹ️ You are editing your own account
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">User Information</CardTitle>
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
              <label className="text-sm font-semibold text-gray-900">Email</label>
              <Input
                type="email"
                value={user.email}
                disabled
                className="mt-1 border-slate-300 bg-gray-100"
              />
              <p className="text-xs text-gray-600 mt-1">Email cannot be changed</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">Role & Permissions</CardTitle>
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
                  disabled={isCurrentUser}
                />
                <div>
                  <p className="font-semibold text-gray-900">👑 Admin</p>
                  <p className="text-sm text-gray-600">Full access to all features</p>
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
                  disabled={isCurrentUser}
                />
                <div>
                  <p className="font-semibold text-gray-900">✏️ Editor</p>
                  <p className="text-sm text-gray-600">Can create and edit content</p>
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
                  disabled={isCurrentUser}
                />
                <div>
                  <p className="font-semibold text-gray-900">👁️ Viewer</p>
                  <p className="text-sm text-gray-600">Read-only access</p>
                </div>
              </label>
            </div>

            {isCurrentUser && (
              <p className="text-xs text-gray-600 italic">You cannot change your own role</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-slate-300"
                disabled={isCurrentUser}
              />
              <span className="text-sm text-gray-900">Active user</span>
            </label>
            {isCurrentUser && (
              <p className="text-xs text-gray-600 mt-2 italic">You cannot deactivate your own account</p>
            )}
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
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}

