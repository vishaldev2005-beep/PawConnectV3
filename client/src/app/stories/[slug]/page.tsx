'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Spinner } from '@/components/ui/Spinner';
import api from '@/lib/api';
import { Story } from '@/types';

export default function StoryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchStory() {
      try {
        const { data } = await api.get<Story>(`/stories/${slug}`);
        setStory(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load story.');
      } finally {
        setLoading(false);
      }
    }
    if (slug) fetchStory();
  }, [slug]);

  const formattedDate = story?.publishedAt
    ? new Date(story.publishedAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : story?.createdAt
    ? new Date(story.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Back Link */}
          <Link
            href="/stories"
            className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-amber-600 transition-colors mb-6"
          >
            <svg
              className="mr-1.5 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Stories
          </Link>

          {loading ? (
            <div className="flex justify-center py-20">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-500">{error}</p>
            </div>
          ) : story ? (
            <article>
              {/* Cover Image */}
              {story.coverImageUrl && (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-100 mb-8">
                  <Image
                    src={story.coverImageUrl}
                    alt={story.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 768px"
                    priority
                  />
                </div>
              )}

              {/* Header */}
              <header className="mb-8">
                {formattedDate && (
                  <p className="text-sm font-medium uppercase tracking-wide text-amber-600 mb-2">
                    {formattedDate}
                  </p>
                )}
                <h1 className="text-3xl font-bold text-gray-900 leading-tight">
                  {story.title}
                </h1>
              </header>

              {/* Content */}
              <div
                className="prose prose-gray prose-amber max-w-none prose-headings:text-gray-900 prose-a:text-amber-600 prose-img:rounded-lg"
                dangerouslySetInnerHTML={{ __html: story.content }}
              />
            </article>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}
