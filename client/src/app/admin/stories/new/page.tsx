'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { Story } from '@/types';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUpload } from '@/components/upload/ImageUpload';
import { RichTextEditor } from '@/components/editor/RichTextEditor';
import toast from 'react-hot-toast';

export default function AdminStoryFormPageWrapper() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><Spinner size="lg" /></div>}>
      <AdminStoryFormPage />
    </Suspense>
  );
}

function AdminStoryFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditing = Boolean(editId);

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    coverImageUrl: '',
    published: false,
  });

  useEffect(() => {
    if (editId) {
      fetchStory(editId);
    }
  }, [editId]);

  const fetchStory = async (id: string) => {
    try {
      const { data } = await api.get<Story>(`/stories/${id}`);
      setForm({
        title: data.title || '',
        content: data.content || '',
        excerpt: data.excerpt || '',
        coverImageUrl: data.coverImageUrl || '',
        published: data.published || false,
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load story');
      router.push('/admin/stories');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!form.content.trim()) {
      toast.error('Content is required');
      return;
    }

    setSubmitting(true);

    const payload = {
      title: form.title.trim(),
      content: form.content,
      excerpt: form.excerpt.trim() || undefined,
      coverImageUrl: form.coverImageUrl || undefined,
      published: form.published,
    };

    try {
      if (isEditing) {
        await api.put(`/stories/${editId}`, payload);
        toast.success('Story updated successfully');
      } else {
        await api.post('/stories', payload);
        toast.success('Story created successfully');
      }
      router.push('/admin/stories');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save story');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Story' : 'Create New Story'}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEditing
            ? 'Update the story details below.'
            : 'Write a new rescue story or blog post.'}
        </p>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Title *"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter the story title"
            required
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Cover Image
            </label>
            <ImageUpload
              value={form.coverImageUrl}
              onChange={(url) => setForm((prev) => ({ ...prev, coverImageUrl: url }))}
            />
          </div>

          <Textarea
            label="Excerpt"
            name="excerpt"
            value={form.excerpt}
            onChange={handleChange}
            placeholder="A short summary of the story (shown on listing pages)..."
            rows={3}
          />

          <RichTextEditor
            value={form.content}
            onChange={(html) => setForm((prev) => ({ ...prev, content: html }))}
          />

          {/* Published checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="published"
              name="published"
              checked={form.published}
              onChange={handleChange}
              className="h-4 w-4 rounded border-gray-300 text-amber-500 focus:ring-amber-200"
            />
            <label htmlFor="published" className="text-sm font-medium text-gray-700">
              Publish this story
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" loading={submitting}>
              {isEditing ? 'Update Story' : 'Create Story'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/admin/stories')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
