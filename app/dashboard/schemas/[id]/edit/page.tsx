// app/dashboard/schemas/[id]/edit/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { schemaAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface SchemaField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'richtext' | 'array' | 'reference';
  required: boolean;
  description?: string;
}

interface Schema {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  fields: SchemaField[];
}

export default function EditSchemaPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuthStore();
  const schemaId = params.id as string;

  const [schema, setSchema] = useState<Schema | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<SchemaField[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSchema();
  }, []);

  const fetchSchema = async () => {
    try {
      setIsLoading(true);
      // We need to get the slug from the current schemas
      // For now, we'll assume we can fetch by ID
      // In production, you'd need to adjust your API
      setError('Schema editor requires API enhancement. Please use the new schema page.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch schema');
    } finally {
      setIsLoading(false);
    }
  };

  const addField = () => {
    setFields([...fields, { name: '', type: 'string', required: false }]);
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const updateField = (index: number, updates: Partial<SchemaField>) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], ...updates };
    setFields(newFields);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (fields.length === 0) {
      setError('At least one field is required');
      return;
    }

    if (fields.some(f => !f.name.trim())) {
      setError('All fields must have a name');
      return;
    }

    try {
      setIsSaving(true);
      await schemaAPI.updateSchema(user?.tenantId || '', schemaId, {
        name,
        description,
        fields,
      });
      router.push('/dashboard/schemas');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update schema');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Loading schema...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/dashboard/schemas">
        <Button variant="outline" className="border-slate-300">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Content Types
        </Button>
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Edit Content Type</h1>
        <p className="text-gray-600 mt-2">Update content type configuration</p>
      </div>

      {error && (
        <div className="p-4 bg-blue-50 border border-blue-300 rounded-lg text-blue-900">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="text-gray-900">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-900">Name</label>
              <Input
                placeholder="e.g., Blog Post"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 border-slate-300 focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-900">Description</label>
              <textarea
                placeholder="Describe this content type..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:border-slate-500"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Fields */}
        <Card className="border-slate-300">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-gray-900">Fields</CardTitle>
            </div>
            <Button
              type="button"
              onClick={addField}
              className="bg-slate-900 hover:bg-slate-800 text-white"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Field
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field, index) => (
              <div key={index} className="p-4 border border-slate-300 rounded-lg space-y-3">
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-gray-900">Field {index + 1}</h4>
                  <Button
                    type="button"
                    onClick={() => removeField(index)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-900">Name</label>
                    <Input
                      placeholder="e.g., title"
                      value={field.name}
                      onChange={(e) => updateField(index, { name: e.target.value })}
                      className="mt-1 border-slate-300 focus:border-slate-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-900">Type</label>
                    <select
                      value={field.type}
                      onChange={(e) => updateField(index, { type: e.target.value as any })}
                      className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:border-slate-500"
                    >
                      <option value="string">Text</option>
                      <option value="number">Number</option>
                      <option value="boolean">Boolean</option>
                      <option value="date">Date</option>
                      <option value="richtext">Rich Text</option>
                      <option value="array">Array</option>
                      <option value="reference">Reference</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-900">Description</label>
                  <Input
                    placeholder="Field description"
                    value={field.description || ''}
                    onChange={(e) => updateField(index, { description: e.target.value })}
                    className="mt-1 border-slate-300 focus:border-slate-500"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(index, { required: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span className="text-sm text-gray-900">Required field</span>
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Link href="/dashboard/schemas" className="flex-1">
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

