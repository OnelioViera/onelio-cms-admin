// app/dashboard/content/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { schemaAPI, contentAPI } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trash2, Edit2, Plus, CheckCircle2, Circle } from 'lucide-react';

interface ContentType {
  _id: string;
  name: string;
  slug: string;
}

interface ContentItem {
  _id: string;
  contentTypeSlug: string;
  data: any;
  isDraft: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export default function ContentPage() {
  const { user } = useAuthStore();
  const [schemas, setSchemas] = useState<ContentType[]>([]);
  const [selectedSchema, setSelectedSchema] = useState<string>('');
  const [content, setContent] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSchemas();
  }, []);

  useEffect(() => {
    if (selectedSchema) {
      fetchContent();
    }
  }, [selectedSchema]);

  const fetchSchemas = async () => {
    try {
      const response = await schemaAPI.listSchemas(user?.tenantId || '');
      const schemaList = response.data.data || [];
      setSchemas(schemaList);
      if (schemaList.length > 0) {
        setSelectedSchema(schemaList[0].slug);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch schemas');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchContent = async () => {
    try {
      setIsLoading(true);
      const response = await contentAPI.listContent(
        user?.tenantId || '',
        selectedSchema
      );
      setContent(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch content');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (contentId: string) => {
    if (!confirm('Are you sure you want to delete this content?')) return;

    try {
      await contentAPI.deleteContent(
        user?.tenantId || '',
        selectedSchema,
        contentId
      );
      setContent(content.filter(c => c._id !== contentId));
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete content');
    }
  };

  const getContentTitle = (item: ContentItem) => {
    const data = item.data;
    return data.title || data.name || data.heading || `Content ${item._id.slice(0, 8)}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content</h1>
          <p className="text-gray-600 mt-2">Create and manage your content entries</p>
        </div>
        {selectedSchema && (
          <Link href={`/dashboard/content/new?schema=${selectedSchema}`}>
            <Button className="bg-slate-900 hover:bg-slate-800 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Entry
            </Button>
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-lg text-red-900">
          {error}
        </div>
      )}

      {/* Schema Selector */}
      {schemas.length > 0 && (
        <Card className="border-slate-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-gray-900">Select Content Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {schemas.map((schema) => (
                <Button
                  key={schema._id}
                  onClick={() => setSelectedSchema(schema.slug)}
                  variant={selectedSchema === schema.slug ? 'default' : 'outline'}
                  className={
                    selectedSchema === schema.slug
                      ? 'bg-slate-900 text-white'
                      : 'border-slate-300'
                  }
                >
                  {schema.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading content...</p>
        </div>
      ) : schemas.length === 0 ? (
        <Card className="border-slate-300">
          <CardContent className="pt-12 pb-12 text-center">
            <p className="text-gray-600 mb-4">No content types available</p>
            <Link href="/dashboard/schemas/new">
              <Button className="bg-slate-900 hover:bg-slate-800 text-white">
                Create a content type first
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : content.length === 0 ? (
        <Card className="border-slate-300">
          <CardContent className="pt-12 pb-12 text-center">
            <p className="text-gray-600 mb-4">No content entries yet</p>
            <Link href={`/dashboard/content/new?schema=${selectedSchema}`}>
              <Button className="bg-slate-900 hover:bg-slate-800 text-white">
                Create your first entry
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {content.map((item) => (
            <Card key={item._id} className="border-slate-300 hover:shadow-md transition-shadow">
              <CardContent className="pt-6 flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  {item.isDraft ? (
                    <Circle className="w-5 h-5 text-gray-400" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {getContentTitle(item)}
                    </h3>
                    <div className="flex gap-3 mt-1">
                      <span className={`text-xs px-2 py-1 rounded ${
                        item.isDraft
                          ? 'bg-yellow-50 text-yellow-700'
                          : 'bg-green-50 text-green-700'
                      }`}>
                        {item.isDraft ? 'Draft' : 'Published'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={`/dashboard/content/${item._id}/edit?schema=${selectedSchema}`}>
                    <Button variant="outline" size="sm" className="border-slate-300">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-slate-300"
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

