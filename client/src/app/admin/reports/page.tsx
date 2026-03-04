'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import api from '@/lib/api';
import { StrayReport } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ImageUpload } from '@/components/upload/ImageUpload';
import toast from 'react-hot-toast';

const REPORT_STATUSES = ['PENDING', 'VERIFIED', 'IN_PROGRESS', 'IN_MEDICAL_CARE', 'RESCUED', 'CLOSED'] as const;

const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
];

export default function AdminReportsPage() {
  const [reports, setReports] = useState<StrayReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<StrayReport | null>(null);
  const [createAnimalForReport, setCreateAnimalForReport] = useState<StrayReport | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const { data } = await api.get('/reports');
      setReports(Array.isArray(data) ? data : data.reports || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    // If marking as RESCUED and no animal linked yet, show create animal form
    const report = reports.find((r) => r.id === id);
    if (status === 'RESCUED' && report && !report.animalId) {
      setCreateAnimalForReport(report);
      return;
    }

    setUpdatingId(id);
    try {
      await api.patch(`/reports/${id}/status`, { status });
      const updated = (r: StrayReport) =>
        r.id === id ? { ...r, status: status as StrayReport['status'] } : r;
      setReports((prev) => prev.map(updated));
      if (selectedReport?.id === id) {
        setSelectedReport((prev) =>
          prev ? { ...prev, status: status as StrayReport['status'] } : prev
        );
      }
      toast.success('Report status updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAnimalCreated = (reportId: string, animal: any) => {
    // Update report in state with linked animal and RESCUED status
    const updated = (r: StrayReport): StrayReport =>
      r.id === reportId
        ? { ...r, status: 'RESCUED', animalId: animal.id, animal }
        : r;
    setReports((prev) => prev.map(updated));
    if (selectedReport?.id === reportId) {
      setSelectedReport((prev) =>
        prev ? { ...prev, status: 'RESCUED', animalId: animal.id, animal } : prev
      );
    }
    setCreateAnimalForReport(null);
  };

  const deleteReport = async (id: string) => {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      return;
    }
    try {
      await api.delete(`/reports/${id}`);
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (selectedReport?.id === id) setSelectedReport(null);
      toast.success('Report deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete report');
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Stray Reports</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage and update stray dog report statuses. Click a row to view full details.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Case ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Description
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Address
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Reporter
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">
                  No reports found.
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <tr
                  key={report.id}
                  onClick={() => setSelectedReport(report)}
                  className="cursor-pointer transition-colors hover:bg-amber-50/50"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-amber-700">
                    {report.caseId}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-sm text-gray-700" title={report.description}>
                    {report.description.length > 60
                      ? report.description.slice(0, 60) + '...'
                      : report.description}
                  </td>
                  <td className="max-w-[150px] truncate px-4 py-3 text-sm text-gray-700">
                    {report.address || '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <StatusBadge status={report.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {report.reporter?.name || '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={report.status}
                        onChange={(e) => updateStatus(report.id, e.target.value)}
                        disabled={updatingId === report.id}
                        className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
                      >
                        {REPORT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => deleteReport(report.id)}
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

      {/* Detail Modal */}
      {selectedReport && (
        <ReportDetailModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onUpdateStatus={updateStatus}
          onDelete={deleteReport}
          updatingId={updatingId}
        />
      )}

      {/* Create Animal Modal — triggered when marking as RESCUED */}
      {createAnimalForReport && (
        <CreateAnimalModal
          report={createAnimalForReport}
          onClose={() => setCreateAnimalForReport(null)}
          onCreated={handleAnimalCreated}
        />
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Report Detail Modal
   ───────────────────────────────────────────── */

function ReportDetailModal({
  report,
  onClose,
  onUpdateStatus,
  onDelete,
  updatingId,
}: {
  report: StrayReport;
  onClose: () => void;
  onUpdateStatus: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  updatingId: string | null;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-1.5 text-gray-500 shadow-sm backdrop-blur hover:bg-gray-100 hover:text-gray-800 transition-colors"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Image */}
        {report.imageUrl ? (
          <div className="relative h-64 w-full bg-gray-100">
            <Image
              src={report.imageUrl}
              alt="Report photo"
              fill
              className="object-cover rounded-t-2xl"
            />
          </div>
        ) : (
          <div className="flex h-48 w-full items-center justify-center rounded-t-2xl bg-gray-100">
            <div className="text-center text-gray-400">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
              </svg>
              <p className="mt-1 text-sm">No photo attached</p>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Header row */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-600 uppercase tracking-wide">
                {report.caseId}
              </p>
              <h2 className="mt-1 text-lg font-bold text-gray-900">Stray Report Details</h2>
            </div>
            <StatusBadge status={report.status} />
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Description</h3>
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
              {report.description}
            </p>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoItem
              label="Address"
              value={report.address || 'Not provided'}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              }
              icon2={
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              }
            />
            <InfoItem
              label="Coordinates"
              value={`${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />
              }
            />
            <InfoItem
              label="Reported On"
              value={new Date(report.createdAt).toLocaleString()}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              }
            />
            <InfoItem
              label="Last Updated"
              value={new Date(report.updatedAt).toLocaleString()}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              }
            />
          </div>

          {/* Reporter info */}
          {report.reporter && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Reporter</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-500">Name: </span>
                  <span className="font-medium text-gray-800">{report.reporter.name}</span>
                </div>
                <div>
                  <span className="text-gray-500">Email: </span>
                  <a href={`mailto:${report.reporter.email}`} className="font-medium text-amber-600 hover:text-amber-700">
                    {report.reporter.email}
                  </a>
                </div>
                {report.reporter.phone && (
                  <div>
                    <span className="text-gray-500">Phone: </span>
                    <a href={`tel:${report.reporter.phone}`} className="font-medium text-amber-600 hover:text-amber-700">
                      {report.reporter.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Linked animal */}
          {report.animal && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">Linked Animal</h3>
              <p className="text-sm text-gray-800">
                <span className="font-medium">{report.animal.name}</span>
                {report.animal.breed && <span className="text-gray-500"> &middot; {report.animal.breed}</span>}
                {' '}&mdash; <StatusBadge status={report.animal.status} />
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 border-t border-gray-200 pt-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Update status:</label>
              <select
                value={report.status}
                onChange={(e) => onUpdateStatus(report.id, e.target.value)}
                disabled={updatingId === report.id}
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
              >
                {REPORT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => onDelete(report.id)}
            >
              Delete Report
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Create Animal Modal — shown when marking RESCUED
   ───────────────────────────────────────────── */

function CreateAnimalModal({
  report,
  onClose,
  onCreated,
}: {
  report: StrayReport;
  onClose: () => void;
  onCreated: (reportId: string, animal: any) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    breed: '',
    estimatedAge: '',
    gender: '',
    weight: '',
    color: '',
    healthStatus: '',
    description: report.description || '',
    imageUrl: report.imageUrl || '',
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error('Animal name is required');
      return;
    }

    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      breed: form.breed.trim() || undefined,
      estimatedAge: form.estimatedAge.trim() || undefined,
      gender: form.gender || undefined,
      weight: form.weight ? parseFloat(form.weight) : undefined,
      color: form.color.trim() || undefined,
      healthStatus: form.healthStatus.trim() || undefined,
      description: form.description.trim() || undefined,
      imageUrl: form.imageUrl || undefined,
    };

    try {
      // 1. Create animal
      const { data: animal } = await api.post('/animals', payload);

      // 2. Link animal to report
      await api.patch(`/reports/${report.id}/link-animal`, { animalId: animal.id });

      // 3. Update report status to RESCUED
      await api.patch(`/reports/${report.id}/status`, { status: 'RESCUED' });

      toast.success('Animal created and report marked as rescued!');
      onCreated(report.id, animal);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create animal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Create Animal Record</h2>
            <p className="text-sm text-gray-500">
              Report <span className="font-medium text-amber-600">{report.caseId}</span> will be marked as rescued
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Pre-filled notice */}
          {(report.imageUrl || report.description) && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Description and image have been pre-filled from the report. You can change them.
            </div>
          )}

          <Input
            label="Name *"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Give the rescued dog a name"
            required
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="Breed"
              name="breed"
              value={form.breed}
              onChange={handleChange}
              placeholder="e.g., Labrador Mix"
            />
            <Input
              label="Estimated Age"
              name="estimatedAge"
              value={form.estimatedAge}
              onChange={handleChange}
              placeholder="e.g., 2 years"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Select
              label="Gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
              options={GENDER_OPTIONS}
              placeholder="Select gender"
            />
            <Input
              label="Weight (kg)"
              name="weight"
              type="number"
              step="0.1"
              min="0"
              value={form.weight}
              onChange={handleChange}
              placeholder="e.g., 12.5"
            />
            <Input
              label="Color"
              name="color"
              value={form.color}
              onChange={handleChange}
              placeholder="e.g., Brown & White"
            />
          </div>

          <Input
            label="Health Status"
            name="healthStatus"
            value={form.healthStatus}
            onChange={handleChange}
            placeholder="e.g., Vaccinated, Healthy"
          />

          <Textarea
            label="Description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the animal's personality, temperament, special needs..."
            rows={3}
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Image
            </label>
            <ImageUpload
              value={form.imageUrl}
              onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
            <Button type="submit" loading={submitting}>
              Create Animal & Mark Rescued
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Info Item helper
   ───────────────────────────────────────────── */

function InfoItem({
  label,
  value,
  icon,
  icon2,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  icon2?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        {icon}
        {icon2}
      </svg>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800 break-words">{value}</p>
      </div>
    </div>
  );
}
