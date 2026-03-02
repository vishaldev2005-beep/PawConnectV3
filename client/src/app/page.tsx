'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Animal, Story } from '@/types';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function HomePage() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [_stats, setStats] = useState({ rescued: 0, adopted: 0, reports: 0 });

  useEffect(() => {
    api.get('/animals').then(r => {
      const arr = Array.isArray(r.data) ? r.data : [];
      setAnimals(arr.slice(0, 3));
    }).catch(() => {});
    api.get('/stories').then(r => {
      const arr = Array.isArray(r.data) ? r.data : [];
      setStories(arr.slice(0, 3));
    }).catch(() => {});
    api.get('/animals?status=ADOPTED').then(r => {
      const arr = Array.isArray(r.data) ? r.data : [];
      setStats(s => ({ ...s, adopted: arr.length }));
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight">
              Every Paw Deserves a{' '}
              <span className="text-amber-500">Loving Home</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              PawConnect bridges the gap between stray dogs and caring families. Report strays,
              adopt a furry friend, or support our mission through donations.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/report"
                className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/25"
              >
                Report a Stray
              </Link>
              <Link
                href="/adoptions"
                className="inline-flex items-center justify-center px-8 py-3 border-2 border-amber-500 text-base font-medium rounded-lg text-amber-600 bg-white hover:bg-amber-50 transition-colors"
              >
                Adopt a Dog
              </Link>
              <Link
                href="/donate"
                className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gray-800 hover:bg-gray-900 transition-colors"
              >
                Donate Now
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How PawConnect Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '1', icon: '📸', title: 'Report', desc: 'Spot a stray? Report them with a photo and location.' },
              { step: '2', icon: '🏥', title: 'Rescue', desc: 'Our team verifies and rescues the reported strays.' },
              { step: '3', icon: '💛', title: 'Rehabilitate', desc: 'Dogs receive medical care, food, and shelter.' },
              { step: '4', icon: '🏠', title: 'Rehome', desc: 'Matched with loving families through adoption.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Animals */}
      {animals.length > 0 && (
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Meet Our Dogs</h2>
              <p className="mt-3 text-gray-600">These adorable pups are looking for their forever homes</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {animals.map((animal) => (
                <Link
                  key={animal.id}
                  href={`/adoptions/${animal.id}`}
                  className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow group"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    {animal.imageUrl ? (
                      <img
                        src={animal.imageUrl}
                        alt={animal.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-amber-100 flex items-center justify-center text-6xl">
                        🐕
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-semibold text-gray-900">{animal.name}</h3>
                    <p className="text-gray-500 mt-1">
                      {[animal.breed, animal.estimatedAge, animal.gender].filter(Boolean).join(' · ')}
                    </p>
                    <span className="inline-block mt-3 text-amber-600 font-medium text-sm">
                      Learn more →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                href="/adoptions"
                className="inline-flex items-center px-6 py-3 border-2 border-amber-500 text-amber-600 font-medium rounded-lg hover:bg-amber-50 transition-colors"
              >
                View All Animals
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Donate CTA */}
      <section className="py-20 bg-gradient-to-r from-amber-500 to-orange-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Help Us Save More Lives</h2>
          <p className="text-amber-100 text-lg mb-8">
            Your donation helps us rescue, rehabilitate, and rehome stray dogs.
            Every rupee counts towards a better life for these animals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/donate"
              className="inline-flex items-center justify-center px-8 py-3 bg-white text-amber-600 font-semibold rounded-lg hover:bg-amber-50 transition-colors shadow-lg"
            >
              Donate Now
            </Link>
            <Link
              href="/surrender"
              className="inline-flex items-center justify-center px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
            >
              Surrender a Dog
            </Link>
          </div>
        </div>
      </section>

      {/* Stories */}
      {stories.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Success Stories</h2>
              <p className="mt-3 text-gray-600">Heartwarming tales from our rescue journeys</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {stories.map((story) => (
                <Link
                  key={story.id}
                  href={`/stories/${story.slug}`}
                  className="bg-white rounded-xl overflow-hidden border hover:shadow-lg transition-shadow group"
                >
                  {story.coverImageUrl && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={story.coverImageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-amber-600 transition-colors">
                      {story.title}
                    </h3>
                    {story.excerpt && (
                      <p className="text-gray-500 mt-2 text-sm line-clamp-2">{story.excerpt}</p>
                    )}
                    <span className="inline-block mt-3 text-amber-600 font-medium text-sm">
                      Read story →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link
                href="/stories"
                className="inline-flex items-center px-6 py-3 border-2 border-amber-500 text-amber-600 font-medium rounded-lg hover:bg-amber-50 transition-colors"
              >
                View All Stories
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Track Case CTA */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Already Reported a Stray?</h2>
          <p className="text-gray-600 mb-6">Track the status of your report using your case ID</p>
          <Link
            href="/track"
            className="inline-flex items-center px-6 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-900 transition-colors"
          >
            Track Your Case
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
