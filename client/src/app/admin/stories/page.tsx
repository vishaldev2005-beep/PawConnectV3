'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Story } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';

export default function AdminStoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const { data } = await api.get('/stories/admin/all');
      setStories(Array.isArray(data) ? data : data.stories || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load stories');
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (story: Story) => {
    setTogglingId(story.id);
    try {
      await api.patch(`/stories/${story.id}/publish`, {
        published: !story.published,
      });
      setStories((prev) =>
        prev.map((s) =>
          s.id === story.id
            ? {
                ...s,
                published: !s.published,
                publishedAt: !s.published ? new Date().toISOString() : s.publishedAt,
              }
            : s
        )
      );
      toast.success(
        story.published ? 'Story unpublished' : 'Story published'
      );
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to toggle publish status');
    } finally {
      setTogglingId(null);
    }
  };

  const deleteStory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this story? This action cannot be undone.')) {
      return;
    }
    try {
      await api.delete(`/stories/${id}`);
      setStories((prev) => prev.filter((s) => s.id !== id));
      toast.success('Story deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete story');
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
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stories</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage rescue stories and blog posts.
          </p>
        </div>
        <Link href="/admin/stories/new">
          <Button>+ New Story</Button>
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Title
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Slug
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Published
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Published Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {stories.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                  No stories found. Create your first story.
                </td>
              </tr>
            ) : (
              stories.map((story) => (
                <tr key={story.id} className="transition-colors hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    {story.title}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500 font-mono">
                    {story.slug}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    {story.published ? (
                      <Badge variant="green">Yes</Badge>
                    ) : (
                      <Badge variant="gray">No</Badge>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {story.publishedAt
                      ? new Date(story.publishedAt).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Button
                        variant={story.published ? 'secondary' : 'primary'}
                        size="sm"
                        loading={togglingId === story.id}
                        onClick={() => togglePublish(story)}
                      >
                        {story.published ? 'Unpublish' : 'Publish'}
                      </Button>
                      <Link href={`/admin/stories/new?edit=${story.id}`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => deleteStory(story.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
