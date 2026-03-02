'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUpload } from '@/components/upload/ImageUpload';

export default function SurrenderPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [dogName, setDogName] = useState('');
  const [dogBreed, setDogBreed] = useState('');
  const [dogAge, setDogAge] = useState('');
  const [reason, setReason] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  // Pre-fill owner info from logged-in user
  useEffect(() => {
    if (user) {
      setOwnerName(user.name || '');
      setOwnerEmail(user.email || '');
      if (user.phone) {
        setOwnerPhone(user.phone);
      }
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await api.post('/surrenders', {
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPhone: ownerPhone.trim(),
        dogName: dogName.trim(),
        dogBreed: dogBreed.trim() || undefined,
        dogAge: dogAge.trim() || undefined,
        reason: reason.trim(),
        imageUrl: imageUrl || undefined,
      });

      toast.success('Surrender request submitted successfully. We will contact you soon.');
      setSubmitted(true);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to submit surrender request. Please try again.';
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

  if (!user) {
    return null;
  }

  // Confirmation Screen
  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 bg-gray-50">
          <Card className="max-w-md w-full text-center">
            <div className="mb-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <svg
                  className="h-8 w-8 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Surrender Request Submitted
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Thank you for reaching out. Our team will review your request and
              contact you at <span className="font-medium">{ownerEmail}</span> within
              24-48 hours regarding next steps.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Button onClick={() => router.push('/')} className="w-full">
                Back to Home
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSubmitted(false);
                  setDogName('');
                  setDogBreed('');
                  setDogAge('');
                  setReason('');
                  setImageUrl('');
                }}
                className="w-full"
              >
                Submit Another Request
              </Button>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-gray-50 py-12 px-4">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900">Surrender a Dog</h1>
            <p className="mt-2 text-gray-500">
              If you can no longer care for your dog, we are here to help find them a
              safe home
            </p>
          </div>

          <Card>
            {/* Info Notice */}
            <div className="mb-6 rounded-md bg-amber-50 border border-amber-200 p-4">
              <p className="text-sm text-amber-800">
                We understand this is a difficult decision. Please provide as much
                detail as possible so we can ensure the best care for your dog.
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Owner Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Owner Information
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Your Name"
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Email"
                      type="email"
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      required
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Dog Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Dog Information
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Dog's Name"
                    type="text"
                    placeholder="e.g., Buddy"
                    value={dogName}
                    onChange={(e) => setDogName(e.target.value)}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Breed (optional)"
                      type="text"
                      placeholder="e.g., Labrador Mix"
                      value={dogBreed}
                      onChange={(e) => setDogBreed(e.target.value)}
                    />
                    <Input
                      label="Approximate Age (optional)"
                      type="text"
                      placeholder="e.g., 3 years"
                      value={dogAge}
                      onChange={(e) => setDogAge(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Reason */}
              <Textarea
                label="Reason for Surrender"
                placeholder="Please explain why you are unable to continue caring for your dog..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />

              {/* Image Upload */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Photo of the Dog (optional)
                </label>
                <ImageUpload
                  onChange={(url: string) => setImageUrl(url)}
                  value={imageUrl}
                />
              </div>

              <Button
                type="submit"
                loading={submitting}
                className="w-full"
                size="lg"
              >
                Submit Surrender Request
              </Button>
            </form>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
