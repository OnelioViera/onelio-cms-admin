// app/dashboard/content/[id]/edit/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { schemaAPI, contentAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

interface SchemaField {
  name: string;
  type: string;
  required: boolean;
  description?: string;
}

interface ContentType {
  _id: string;
  slug: string;
  name: string;
  fields: SchemaField[];
}

interface ContentItem {
  _id: string;
  data: Record<string, any>;
  isDraft: boolean;
  publishedAt?: string;
}

export default function EditContentPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const contentId = params.id as string;
  const schemaSlug = searchParams.get('schema');

  const [schema, setSchema] = useState<ContentType | null>(null);
  const [content, setContent] = useState<ContentItem | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isDraft, setIsDraft] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (schemaSlug && contentId) {
      fetchData();
    }
  }, [schemaSlug, contentId]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [schemaRes, contentRes] = await Promise.all([
        schemaAPI.getSchema(user?.tenantId || '', schemaSlug || ''),
        contentAPI.getContent(user?.tenantId || '', schemaSlug || '', contentId),
      ]);

      setSchema(schemaRes.data.data);
      setContent(contentRes.data.data);
      setFormData(contentRes.data.data.data);
      setIsDraft(contentRes.data.data.isDraft);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (fieldName: string, value: any, type: string) => {
    if (type === 'number') {
      setFormData({ ...formData, [fieldName]: value ? Number(value) : '' });
    } else if (type === 'boolean') {
      setFormData({ ...formData, [fieldName]: value === 'true' });
    } else if (type === 'date') {
      setFormData({ ...formData, [fieldName]: value });
    } else {
      setFormData({ ...formData, [fieldName]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!schema) {
      setError('Schema not found');
      return;
    }

    // Validate required fields
    for (const field of schema.fields) {
      if (field.required && !formData[field.name]) {
        setError(`${field.name} is required`);
        return;
      }
    }

    try {
      setIsSaving(true);
      await contentAPI.updateContent(
        user?.tenantId || '',
        schema.slug,
        contentId,
        {
          data: formData,
          isDraft,
        }
      );
      router.push('/dashboard/content');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update content');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setIsSaving(true);
      await contentAPI.publishContent(
        user?.tenantId || '',
        schema?.slug || '',
        contentId
      );
      setIsDraft(false);
      setContent(content ? { ...content, isDraft: false, publishedAt: new Date().toISOString() } : null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to publish content');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Loading content...</p>
      </div>
    );
  }

  if (!schema || !content) {
    return (
      <div className="space-y-6">
        <Link href="/dashboard/content">
          <Button variant="outline" className="border-slate-300">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Content
          </Button>
        </Link>
        <Card className="border-red-300">
          <CardContent className="pt-6">
            <p className="text-red-900">Content not found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/dashboard/content">
        <Button variant="outline" className="border-slate-300">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Content
        </Button>
      </Link>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Content</h1>
          <p className="text-gray-600 mt-2">
            {!isDraft && (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Published
              </span>
            )}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-300 rounded-lg text-red-900">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Content Fields */}
        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {schema.fields.map((field) => (
              <div key={field.name}>
                <label className="text-sm font-semibold text-gray-900">
                  {field.name}
                  {field.required && <span className="text-red-600">*</span>}
                </label>
                {field.description && (
                  <p className="text-xs text-gray-600 mt-1">{field.description}</p>
                )}

                {field.type === 'richtext' ? (
                  <textarea
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value, field.type)}
                    className="mt-2 w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:border-slate-500"
                    rows={4}
                    placeholder={`Enter ${field.name}...`}
                  />
                ) : field.type === 'boolean' ? (
                  <div className="mt-2 flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name={field.name}
                        value="true"
                        checked={formData[field.name] === true}
                        onChange={(e) => handleInputChange(field.name, e.target.value, field.type)}
                        className="rounded border-slate-300"
                      />
                      <span className="text-sm">Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name={field.name}
                        value="false"
                        checked={formData[field.name] === false}
                        onChange={(e) => handleInputChange(field.name, e.target.value, field.type)}
                        className="rounded border-slate-300"
                      />
                      <span className="text-sm">No</span>
                    </label>
                  </div>
                ) : (
                  <Input
                    type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value, field.type)}
                    className="mt-2 border-slate-300 focus:border-slate-500"
                    placeholder={`Enter ${field.name}...`}
                  />
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Status */}
        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-2">
                {isDraft ? '🟡 Draft' : '🟢 Published'}
              </p>
              <p className="text-xs text-gray-600">
                {isDraft
                  ? 'This content is saved as a draft and not visible to the public.'
                  : 'This content is published and visible to the public.'}
              </p>
            </div>

            {isDraft && (
              <Button
                type="button"
                onClick={handlePublish}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={isSaving}
              >
                {isSaving ? 'Publishing...' : 'Publish Now'}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Link href="/dashboard/content" className="flex-1">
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

