'use client';

import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function DonateSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 bg-gradient-to-b from-amber-50 to-white">
        <Card className="max-w-lg w-full text-center py-10">
          {/* Celebration Icon */}
          <div className="mb-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
              <svg
                className="h-10 w-10 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
            </div>
          </div>

          {/* Message */}
          <h1 className="text-3xl font-bold text-gray-900">Thank You!</h1>
          <p className="mt-3 text-lg text-amber-700 font-medium">
            Your generosity makes a real difference
          </p>
          <p className="mt-3 text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
            Your donation helps us rescue and care for stray dogs in need.
            Every rupee brings them one step closer to a loving home. A
            confirmation has been sent to your email.
          </p>

          {/* Warm Amber Divider */}
          <div className="my-8 flex items-center justify-center gap-2">
            <div className="h-px w-12 bg-amber-200" />
            <svg
              className="h-5 w-5 text-amber-400"
              viewBox="0 0 24 24"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <ellipse cx="7.5" cy="4.5" rx="2" ry="2.5" />
              <ellipse cx="16.5" cy="4.5" rx="2" ry="2.5" />
              <ellipse cx="4" cy="9.5" rx="2" ry="2.5" />
              <ellipse cx="20" cy="9.5" rx="2" ry="2.5" />
              <path d="M12 21c-4.5 0-7-3-7-6 0-2.5 2-5 4-6.5a5.5 5.5 0 0 1 6 0c2 1.5 4 4 4 6.5 0 3-2.5 6-7 6z" />
            </svg>
            <div className="h-px w-12 bg-amber-200" />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/">
              <Button size="lg" className="w-full sm:w-auto">
                Back to Home
              </Button>
            </Link>
            <Link href="/donate">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Donate Again
              </Button>
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
