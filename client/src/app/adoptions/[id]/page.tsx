'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Animal } from '@/types';

const housingOptions = [
  { value: 'Apartment', label: 'Apartment' },
  { value: 'House', label: 'House' },
  { value: 'Farm', label: 'Farm' },
  { value: 'Other', label: 'Other' },
];

export default function AnimalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();

  const [animal, setAnimal] = useState<Animal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [myApplication, setMyApplication] = useState<{ id: string; status: string } | null>(null);

  // Adoption form state
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    applicantName: '',
    applicantEmail: '',
    applicantPhone: '',
    address: '',
    reason: '',
    hasExperience: false,
    housingType: 'Apartment',
  });

  useEffect(() => {
    async function fetchAnimal() {
      try {
        const { data } = await api.get<Animal>(`/animals/${id}`);
        setAnimal(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load animal details.');
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchAnimal();
  }, [id]);

  // Check if logged-in user already has an application for this animal
  useEffect(() => {
    async function fetchMyApplication() {
      try {
        const { data } = await api.get('/adoptions/my');
        const apps = Array.isArray(data) ? data : [];
        const match = apps.find((a: any) => a.animalId === id);
        if (match) setMyApplication({ id: match.id, status: match.status });
      } catch {
        // Not logged in or failed — ignore
      }
    }
    if (user && id) fetchMyApplication();
  }, [user, id]);

  // Pre-fill user details when auth loads
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        applicantName: prev.applicantName || user.name,
        applicantEmail: prev.applicantEmail || user.email,
        applicantPhone: prev.applicantPhone || user.phone || '',
      }));
    }
  }, [user]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!animal) return;

    setSubmitting(true);
    try {
      await api.post('/adoptions', {
        animalId: animal.id,
        ...form,
      });
      toast.success('Adoption application submitted successfully!');
      setSubmitted(true);
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || 'Failed to submit application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Back Link */}
          <Link
            href="/adoptions"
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
            Back to Adoptions
          </Link>

          {loading ? (
            <div className="flex justify-center py-20">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-red-500">{error}</p>
            </div>
          ) : animal ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Image & Details */}
              <div>
                {/* Image */}
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100">
                  {animal.imageUrl ? (
                    <Image
                      src={animal.imageUrl}
                      alt={animal.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <svg
                        className="h-24 w-24 text-gray-300"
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
                </div>

                {/* Details Grid */}
                <div className="mt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <h1 className="text-2xl font-bold text-gray-900">{animal.name}</h1>
                    <StatusBadge status={animal.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {animal.breed && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                          Breed
                        </p>
                        <p className="mt-0.5 text-sm text-gray-900">{animal.breed}</p>
                      </div>
                    )}
                    {animal.estimatedAge && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                          Age
                        </p>
                        <p className="mt-0.5 text-sm text-gray-900">
                          {animal.estimatedAge}
                        </p>
                      </div>
                    )}
                    {animal.gender && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                          Gender
                        </p>
                        <p className="mt-0.5 text-sm text-gray-900">{animal.gender}</p>
                      </div>
                    )}
                    {animal.weight != null && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                          Weight
                        </p>
                        <p className="mt-0.5 text-sm text-gray-900">
                          {animal.weight} kg
                        </p>
                      </div>
                    )}
                    {animal.color && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                          Color
                        </p>
                        <p className="mt-0.5 text-sm text-gray-900">{animal.color}</p>
                      </div>
                    )}
                    {animal.healthStatus && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                          Health Status
                        </p>
                        <p className="mt-0.5 text-sm text-gray-900">
                          {animal.healthStatus}
                        </p>
                      </div>
                    )}
                  </div>

                  {animal.description && (
                    <div className="mt-6">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400 mb-1">
                        About
                      </p>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {animal.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column - Adoption Form / Status */}
              <div>
                {/* User has an existing application for this animal */}
                {myApplication || submitted ? (
                  (() => {
                    const status = submitted ? 'PENDING' : myApplication!.status;
                    const isApproved = status === 'APPROVED';
                    const isRejected = status === 'REJECTED';
                    const isPending = status === 'PENDING' || status === 'UNDER_REVIEW';

                    return (
                      <div
                        className={`rounded-xl border p-8 text-center ${
                          isApproved
                            ? 'border-green-200 bg-green-50'
                            : isRejected
                            ? 'border-red-200 bg-red-50'
                            : 'border-amber-200 bg-amber-50'
                        }`}
                      >
                        {isApproved ? (
                          <>
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                              <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-green-800">
                              Congratulations!
                            </h3>
                            <p className="mt-2 text-sm text-green-700">
                              Your adoption application for <strong>{animal.name}</strong> has been <strong>approved</strong>!
                              Our team will contact you shortly with the next steps to bring {animal.name} home.
                            </p>
                          </>
                        ) : isRejected ? (
                          <>
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-red-800">
                              Application Not Approved
                            </h3>
                            <p className="mt-2 text-sm text-red-700">
                              Unfortunately, your application for <strong>{animal.name}</strong> was not approved this time.
                              Don&apos;t give up — there are many other dogs looking for a loving home!
                            </p>
                            <Link href="/adoptions">
                              <Button className="mt-4" variant="secondary">
                                Browse Other Animals
                              </Button>
                            </Link>
                          </>
                        ) : (
                          <>
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                              <svg className="h-8 w-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-amber-800">
                              Application Under Review
                            </h3>
                            <p className="mt-2 text-sm text-amber-700">
                              Your adoption application for <strong>{animal.name}</strong> has been submitted and is being reviewed.
                              We&apos;ll get back to you soon!
                            </p>
                          </>
                        )}
                        <Link
                          href="/my-applications"
                          className={`mt-4 inline-flex items-center text-sm font-medium transition-colors ${
                            isApproved
                              ? 'text-green-700 hover:text-green-800'
                              : isRejected
                              ? 'text-red-700 hover:text-red-800'
                              : 'text-amber-700 hover:text-amber-800'
                          }`}
                        >
                          View All My Applications →
                        </Link>
                      </div>
                    );
                  })()
                ) : animal.status === 'AVAILABLE' ? (
                  !authLoading && user ? (
                    <div className="rounded-xl border border-gray-200 bg-white shadow-md p-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-1">
                        Apply to Adopt {animal.name}
                      </h2>
                      <p className="text-sm text-gray-500 mb-6">
                        Fill out the form below and we will get in touch with you.
                      </p>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                          label="Full Name"
                          name="applicantName"
                          value={form.applicantName}
                          onChange={handleChange}
                          required
                        />
                        <Input
                          label="Email"
                          name="applicantEmail"
                          type="email"
                          value={form.applicantEmail}
                          onChange={handleChange}
                          required
                        />
                        <Input
                          label="Phone"
                          name="applicantPhone"
                          type="tel"
                          value={form.applicantPhone}
                          onChange={handleChange}
                          required
                        />
                        <Input
                          label="Address"
                          name="address"
                          value={form.address}
                          onChange={handleChange}
                          required
                        />
                        <Textarea
                          label="Why do you want to adopt?"
                          name="reason"
                          value={form.reason}
                          onChange={handleChange}
                          placeholder="Tell us about yourself and why you would be a good fit..."
                          required
                        />
                        <Select
                          label="Housing Type"
                          name="housingType"
                          value={form.housingType}
                          onChange={handleChange}
                          options={housingOptions}
                        />

                        {/* Checkbox */}
                        <div className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            id="hasExperience"
                            name="hasExperience"
                            checked={form.hasExperience}
                            onChange={handleChange}
                            className="mt-1 h-4 w-4 rounded border-gray-300 text-amber-500 focus:ring-amber-400"
                          />
                          <label
                            htmlFor="hasExperience"
                            className="text-sm text-gray-700"
                          >
                            I have prior experience with dogs
                          </label>
                        </div>

                        <Button
                          type="submit"
                          loading={submitting}
                          className="w-full"
                          size="lg"
                        >
                          Submit Application
                        </Button>
                      </form>
                    </div>
                  ) : !authLoading ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      <h3 className="mt-4 text-lg font-semibold text-gray-900">
                        Want to adopt {animal.name}?
                      </h3>
                      <p className="mt-2 text-sm text-gray-500">
                        Please log in to submit an adoption application.
                      </p>
                      <Link href="/login">
                        <Button className="mt-4" size="lg">
                          Login to Apply for Adoption
                        </Button>
                      </Link>
                    </div>
                  ) : null
                ) : (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
                    <StatusBadge status={animal.status} className="text-sm" />
                    <h3 className="mt-4 text-lg font-semibold text-gray-900">
                      Not Available for Adoption
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      {animal.status === 'ADOPTED'
                        ? `${animal.name} has already found a forever home!`
                        : animal.status === 'ADOPTION_PENDING'
                        ? `${animal.name} has a pending adoption application being reviewed.`
                        : `${animal.name} is currently under care and not available for adoption.`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}
