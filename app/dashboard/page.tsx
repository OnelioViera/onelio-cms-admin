// app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { tenantAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [tenant, setTenant] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const response = await tenantAPI.getTenant();
        setTenant(response.data.data);
      } catch (error) {
        console.error('Failed to fetch tenant:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTenant();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}!</h1>
        <p className="text-gray-600 mt-2">Manage your CMS content and schemas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-amber-200">
          <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
            <CardTitle className="text-lg text-amber-900">Tenant Info</CardTitle>
            <CardDescription>Current workspace</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="text-gray-500">Loading...</div>
            ) : tenant ? (
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-semibold text-gray-900">{tenant.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Slug</p>
                  <p className="font-mono text-sm bg-amber-50 p-2 rounded border border-amber-200">
                    {tenant.slug}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-gray-500">No tenant data</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-200">
          <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
            <CardTitle className="text-lg text-amber-900">Your Role</CardTitle>
            <CardDescription>Permission level</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-amber-600 uppercase">
              {user?.role}
            </div>
            <p className="text-sm text-gray-600 mt-3">
              {user?.role === 'admin' && 'Full access to all features'}
              {user?.role === 'editor' && 'Can create and edit content'}
              {user?.role === 'viewer' && 'Read-only access'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-200">
          <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
            <CardTitle className="text-lg text-amber-900">Quick Links</CardTitle>
            <CardDescription>Navigation shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-2">
            <Link href="/dashboard/schemas">
              <Button variant="ghost" className="w-full justify-start text-amber-600 hover:text-amber-700 hover:bg-amber-50">
                → Manage Content Types
              </Button>
            </Link>
            <Link href="/dashboard/content">
              <Button variant="ghost" className="w-full justify-start text-amber-600 hover:text-amber-700 hover:bg-amber-50">
                → Browse Content
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="border-amber-200">
        <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
          <CardTitle className="text-amber-900">Getting Started</CardTitle>
          <CardDescription>First steps with your CMS</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="font-bold text-amber-600 min-w-fit">1.</span>
              <span className="text-gray-700">Go to <strong className="text-gray-900">Content Types</strong> to define your content structure</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-amber-600 min-w-fit">2.</span>
              <span className="text-gray-700">Create your first content type with fields</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-amber-600 min-w-fit">3.</span>
              <span className="text-gray-700">Navigate to <strong className="text-gray-900">Content</strong> to create entries</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-amber-600 min-w-fit">4.</span>
              <span className="text-gray-700">Publish your content to make it live</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

