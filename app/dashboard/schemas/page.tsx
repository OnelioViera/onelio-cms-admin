// app/dashboard/schemas/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { schemaAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trash2, Edit2, Plus } from 'lucide-react';

interface ContentType {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  fields: any[];
  createdAt: string;
  updatedAt: string;
}

export default function SchemasPage() {
  const { user } = useAuthStore();
  const [schemas, setSchemas] = useState<ContentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSchemas();
  }, []);

  const fetchSchemas = async () => {
    try {
      setIsLoading(true);
      const response = await schemaAPI.listSchemas(user?.tenantId || '');
      setSchemas(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch schemas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (tenantId: string, contentTypeId: string) => {
    if (!confirm('Are you sure you want to delete this content type?')) return;

    try {
      await schemaAPI.deleteSchema(tenantId, contentTypeId);
      setSchemas(schemas.filter(s => s._id !== contentTypeId));
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete schema');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content Types</h1>
          <p className="text-gray-600 mt-2">Define and manage your content structures</p>
        </div>
        <Link href="/dashboard/schemas/new">
          <Button className="bg-slate-900 hover:bg-slate-800 text-white">
            <Plus className="w-4 h-4 mr-2" />
            New Content Type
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
          <p className="text-gray-600">Loading content types...</p>
        </div>
      ) : schemas.length === 0 ? (
        <Card className="border-slate-300">
          <CardContent className="pt-12 pb-12 text-center">
            <p className="text-gray-600 mb-4">No content types yet</p>
            <Link href="/dashboard/schemas/new">
              <Button className="bg-slate-900 hover:bg-slate-800 text-white">
                Create your first content type
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schemas.map((schema) => (
            <Card key={schema._id} className="border-slate-300 hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <CardTitle className="text-gray-900">{schema.name}</CardTitle>
                <CardDescription className="text-slate-600">
                  <code className="bg-slate-100 px-2 py-1 rounded text-sm">{schema.slug}</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {schema.description && (
                  <p className="text-sm text-gray-600">{schema.description}</p>
                )}
                
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2">Fields ({schema.fields.length})</p>
                  <div className="space-y-1">
                    {schema.fields.slice(0, 3).map((field, idx) => (
                      <div key={idx} className="text-xs text-gray-600">
                        • <span className="font-medium">{field.name}</span> ({field.type})
                      </div>
                    ))}
                    {schema.fields.length > 3 && (
                      <div className="text-xs text-gray-500 italic">
                        +{schema.fields.length - 3} more field{schema.fields.length - 3 > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Link href={`/dashboard/schemas/${schema._id}/edit`} className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(user?.tenantId || '', schema._id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

