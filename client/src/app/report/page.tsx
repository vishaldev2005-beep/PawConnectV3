'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUpload } from '@/components/upload/ImageUpload';
import { LocationPicker } from '@/components/maps/LocationPicker';

interface LocationData {
  lat: number;
  lng: number;
  address?: string;
}

export default function ReportPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('Please provide a description of the stray dog.');
      return;
    }

    if (!location) {
      setError('Please select a location on the map.');
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await api.post('/reports', {
        description: description.trim(),
        imageUrl: imageUrl || undefined,
        latitude: location.lat,
        longitude: location.lng,
        address: location.address,
      });

      const caseId = data.report?.caseId || data.caseId || 'N/A';
      toast.success(`Report submitted! Case ID: ${caseId}`);
      router.push(`/track?caseId=${caseId}`);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to submit report. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <Spinner size="lg" />
        </main>
        <Footer />
      </div>
    );
  }

  // Don't render the form if not logged in (redirect is pending)
  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-gray-50 py-12 px-4">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900">Report a Stray Dog</h1>
            <p className="mt-2 text-gray-500">
              Help us rescue stray dogs by providing details and location
            </p>
          </div>

          <Card>
            {/* Error Banner */}
            {error && (
              <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Description */}
              <Textarea
                label="Description"
                placeholder="Describe the stray dog you spotted (appearance, behaviour, condition, etc.)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              {/* Image Upload */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Photo (optional but helpful)
                </label>
                <ImageUpload
                  onChange={(url: string) => setImageUrl(url)}
                  value={imageUrl}
                />
              </div>

              {/* Location Picker */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Location
                </label>
                <LocationPicker
                  value={location || undefined}
                  onChange={(loc) => setLocation(loc)}
                />
                {location && (
                  <p className="mt-2 text-sm text-gray-500">
                    Selected: {location.address || `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                loading={submitting}
                className="w-full"
                size="lg"
              >
                Submit Report
              </Button>
            </form>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
