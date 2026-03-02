'use client';

import Link from 'next/link';
import { Story } from '@/types';

interface StoryCardProps {
  story: Story;
}

export function StoryCard({ story }: StoryCardProps) {
  const formattedDate = story.publishedAt
    ? new Date(story.publishedAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg">
      {/* Cover Image */}
      <div className="relative h-48 w-full overflow-hidden bg-gray-100">
        {story.coverImageUrl ? (
          <img
            src={story.coverImageUrl}
            alt={story.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-amber-50 text-amber-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-14 w-14"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        {formattedDate && (
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-amber-600">
            {formattedDate}
          </p>
        )}

        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
          {story.title}
        </h3>

        {story.excerpt && (
          <p className="mt-2 text-sm leading-relaxed text-gray-600 line-clamp-3">
            {story.excerpt}
          </p>
        )}

        <Link
          href={`/stories/${story.slug}`}
          className="mt-4 inline-flex items-center text-sm font-medium text-amber-600 transition-colors hover:text-amber-700"
        >
          Read More
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}
