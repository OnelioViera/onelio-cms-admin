// app/dashboard/users/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { userAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trash2, Edit2, Plus, Shield, Edit3 } from 'lucide-react';

interface User {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  isActive: boolean;
  createdAt: string;
}

export default function UsersPage() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await userAPI.listUsers(user?.tenantId || '');
      setUsers(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    if (userId === user?.id) {
      setError('You cannot delete your own account');
      return;
    }

    try {
      await userAPI.deleteUser(user?.tenantId || '', userId);
      setUsers(users.filter(u => u._id !== userId));
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'editor':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'viewer':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return '👑';
      case 'editor':
        return '✏️';
      case 'viewer':
        return '👁️';
      default:
        return '👤';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600 mt-2">Manage team members and their permissions</p>
        </div>
        <Link href="/dashboard/users/new">
          <Button className="bg-slate-900 hover:bg-slate-800 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-lg text-red-900">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading users...</p>
        </div>
      ) : users.length === 0 ? (
        <Card className="border-slate-300">
          <CardContent className="pt-12 pb-12 text-center">
            <p className="text-gray-600 mb-4">No users yet</p>
            <Link href="/dashboard/users/new">
              <Button className="bg-slate-900 hover:bg-slate-800 text-white">
                Invite your first user
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {users.map((usr) => (
            <Card key={usr._id} className="border-slate-300 hover:shadow-md transition-shadow">
              <CardContent className="pt-6 flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center text-xl font-bold">
                    {usr.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{usr.name}</h3>
                    <p className="text-base text-gray-600 mt-1">{usr.email}</p>
                    <div className="flex gap-2 mt-3">
                      <span className={`text-sm px-3 py-1 rounded border font-semibold ${getRoleColor(usr.role)}`}>
                        {getRoleIcon(usr.role)} {usr.role.charAt(0).toUpperCase() + usr.role.slice(1)}
                      </span>
                      <span className={`text-sm px-3 py-1 rounded font-semibold ${usr.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-50 text-gray-700'}`}>
                        {usr.isActive ? '✓ Active' : '✗ Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={`/dashboard/users/${usr._id}/edit`}>
                    <Button variant="outline" size="sm" className="border-slate-300">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </Link>
                  {usr._id !== user?.id && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(usr._id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 border-slate-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

