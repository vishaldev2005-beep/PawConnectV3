'use client';

import { useState, useEffect, FormEvent, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { StrayReport } from '@/types';

const statusTimeline: Record<string, { label: string; description: string }> = {
  PENDING: { label: 'Pending', description: 'Report received and awaiting review' },
  VERIFIED: { label: 'Verified', description: 'Report has been verified by our team' },
  IN_PROGRESS: { label: 'In Progress', description: 'Rescue team is on the way' },
  IN_MEDICAL_CARE: { label: 'In Medical Care', description: 'The dog is receiving medical treatment' },
  RESCUED: { label: 'Rescued', description: 'The dog has been safely rescued' },
  CLOSED: { label: 'Closed', description: 'This case has been closed' },
};

const statusOrder = ['PENDING', 'VERIFIED', 'IN_PROGRESS', 'IN_MEDICAL_CARE', 'RESCUED', 'CLOSED'];

function getStatusIndex(status: string): number {
  return statusOrder.indexOf(status);
}

export default function TrackPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>}>
      <TrackPage />
    </Suspense>
  );
}

function TrackPage() {
  const searchParams = useSearchParams();
  const initialCaseId = searchParams.get('caseId') || '';

  const [caseId, setCaseId] = useState(initialCaseId);
  const [report, setReport] = useState<StrayReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  // Auto-search if caseId is in URL
  useEffect(() => {
    if (initialCaseId) {
      fetchReport(initialCaseId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReport = async (id: string) => {
    setLoading(true);
    setError('');
    setReport(null);
    setSearched(true);

    try {
      const { data } = await api.get(`/reports/track/${id.trim()}`);
      setReport(data.report || data);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Case not found. Please check the Case ID and try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!caseId.trim()) {
      setError('Please enter a Case ID');
      return;
    }
    fetchReport(caseId);
  };

  const currentStatusIndex = report ? getStatusIndex(report.status) : -1;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-gray-50 py-12 px-4">
        <div className="mx-auto max-w-2xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900">Track Your Case</h1>
            <p className="mt-2 text-gray-500">
              Enter your Case ID to check the status of your stray dog report
            </p>
          </div>

          {/* Search Form */}
          <Card className="mb-8">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <div className="flex-1">
                <Input
                  placeholder="PAW-2026-00001"
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value.toUpperCase())}
                  helperText="Format: PAW-YYYY-NNNNN"
                />
              </div>
              <Button type="submit" loading={loading} size="lg">
                Track
              </Button>
            </form>
          </Card>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          )}

          {/* Error State */}
          {!loading && error && searched && (
            <Card>
              <div className="text-center py-6">
                <svg
                  className="mx-auto h-12 w-12 text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                  />
                </svg>
                <p className="mt-3 text-gray-600">{error}</p>
              </div>
            </Card>
          )}

          {/* Report Details */}
          {!loading && report && (
            <div className="space-y-6">
              {/* Status Card */}
              <Card>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Case ID</p>
                    <p className="text-lg font-bold text-gray-900 font-mono">
                      {report.caseId}
                    </p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>

                {/* Status Timeline */}
                <div className="relative">
                  {statusOrder.map((status, index) => {
                    const isCompleted = index <= currentStatusIndex;
                    const isCurrent = index === currentStatusIndex;
                    const info = statusTimeline[status];

                    return (
                      <div key={status} className="flex gap-4 pb-6 last:pb-0">
                        {/* Timeline dot and line */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`
                              h-4 w-4 rounded-full border-2 shrink-0
                              ${
                                isCurrent
                                  ? 'bg-amber-500 border-amber-500'
                                  : isCompleted
                                  ? 'bg-green-500 border-green-500'
                                  : 'bg-white border-gray-300'
                              }
                            `.trim()}
                          />
                          {index < statusOrder.length - 1 && (
                            <div
                              className={`w-0.5 flex-1 min-h-[24px] ${
                                isCompleted && index < currentStatusIndex
                                  ? 'bg-green-300'
                                  : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>
                        {/* Content */}
                        <div className="pb-2">
                          <p
                            className={`text-sm font-medium ${
                              isCompleted ? 'text-gray-900' : 'text-gray-400'
                            }`}
                          >
                            {info.label}
                          </p>
                          <p
                            className={`text-xs ${
                              isCompleted ? 'text-gray-500' : 'text-gray-300'
                            }`}
                          >
                            {info.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Report Details Card */}
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Report Details
                </h2>

                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Description</dt>
                    <dd className="mt-1 text-sm text-gray-900">{report.description}</dd>
                  </div>

                  {report.address && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Location</dt>
                      <dd className="mt-1 text-sm text-gray-900">{report.address}</dd>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Reported On</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(report.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(report.updatedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </dd>
                    </div>
                  </div>
                </dl>

                {/* Report Image */}
                {report.imageUrl && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500 mb-2">Photo</p>
                    <div className="relative h-64 w-full overflow-hidden rounded-lg">
                      <Image
                        src={report.imageUrl}
                        alt="Reported stray dog"
                        fill
                        className="object-cover"
                        sizes="(max-width: 672px) 100vw, 672px"
                      />
                    </div>
                  </div>
                )}
              </Card>

              {/* Linked Animal Info */}
              {report.animal && (
                <Card>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Rescued Animal Info
                  </h2>

                  <div className="flex gap-4">
                    {report.animal.imageUrl && (
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={report.animal.imageUrl}
                          alt={report.animal.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      </div>
                    )}
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Name</dt>
                        <dd className="text-sm text-gray-900">{report.animal.name}</dd>
                      </div>
                      {report.animal.breed && (
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Breed</dt>
                          <dd className="text-sm text-gray-900">{report.animal.breed}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Status</dt>
                        <dd className="mt-0.5">
                          <StatusBadge status={report.animal.status} />
                        </dd>
                      </div>
                      {report.animal.healthStatus && (
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Health</dt>
                          <dd className="text-sm text-gray-900">
                            {report.animal.healthStatus}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
