'use client';

import Link from 'next/link';
import { Animal } from '@/types';

interface AnimalCardProps {
  animal: Animal;
}

const statusConfig: Record<
  Animal['status'],
  { label: string; bg: string; text: string }
> = {
  AVAILABLE: { label: 'Available', bg: 'bg-green-100', text: 'text-green-700' },
  ADOPTION_PENDING: {
    label: 'Adoption Pending',
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
  },
  ADOPTED: { label: 'Adopted', bg: 'bg-purple-100', text: 'text-purple-700' },
  IN_CARE: { label: 'In Care', bg: 'bg-blue-100', text: 'text-blue-700' },
};

export function AnimalCard({ animal }: AnimalCardProps) {
  const status = statusConfig[animal.status];

  return (
    <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg">
      {/* Image */}
      <div className="relative h-52 w-full overflow-hidden bg-gray-100">
        {animal.imageUrl ? (
          <img
            src={animal.imageUrl}
            alt={animal.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-16 w-16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </div>
        )}

        {/* Status Badge */}
        <span
          className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.bg} ${status.text}`}
        >
          {status.label}
        </span>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">{animal.name}</h3>

        <div className="mt-1 space-y-0.5 text-sm text-gray-600">
          {animal.breed && <p>Breed: {animal.breed}</p>}
          <div className="flex gap-3">
            {animal.estimatedAge && <span>Age: {animal.estimatedAge}</span>}
            {animal.gender && <span>Gender: {animal.gender}</span>}
          </div>
        </div>

        <Link
          href={`/adoptions/${animal.id}`}
          className="mt-4 inline-block w-full rounded-md bg-amber-500 px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:ring-offset-2"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
