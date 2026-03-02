'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { AdoptionApplication } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const ADOPTION_STATUSES = ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const;

export default function AdminAdoptionsPage() {
  const [adoptions, setAdoptions] = useState<AdoptionApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedAdoption, setSelectedAdoption] = useState<AdoptionApplication | null>(null);

  useEffect(() => {
    fetchAdoptions();
  }, []);

  const fetchAdoptions = async () => {
    try {
      const { data } = await api.get('/adoptions');
      setAdoptions(Array.isArray(data) ? data : data.adoptions || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load adoption applications');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await api.patch(`/adoptions/${id}/status`, { status });
      setAdoptions((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: status as AdoptionApplication['status'] } : a
        )
      );
      toast.success('Adoption status updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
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
        <h1 className="text-2xl font-bold text-gray-900">Adoption Applications</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review and manage adoption applications.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Applicant Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Animal
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Housing
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Experience
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status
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
            {adoptions.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-sm text-gray-500">
                  No adoption applications found.
                </td>
              </tr>
            ) : (
              adoptions.map((adoption) => (
                <tr
                  key={adoption.id}
                  className="cursor-pointer transition-colors hover:bg-gray-50"
                  onClick={() => setSelectedAdoption(adoption)}
                >
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    {adoption.applicantName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {adoption.applicantEmail}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {adoption.animal?.name || '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {adoption.housingType || '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {adoption.hasExperience ? 'Yes' : 'No'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <StatusBadge status={adoption.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(adoption.createdAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={adoption.status}
                      onChange={(e) => updateStatus(adoption.id, e.target.value)}
                      disabled={updatingId === adoption.id}
                      className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
                    >
                      {ADOPTION_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      <Modal
        open={selectedAdoption !== null}
        onClose={() => setSelectedAdoption(null)}
        title="Adoption Application Details"
        size="lg"
      >
        {selectedAdoption && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Applicant Name</p>
                <p className="mt-1 text-sm text-gray-900">{selectedAdoption.applicantName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Email</p>
                <p className="mt-1 text-sm text-gray-900">{selectedAdoption.applicantEmail}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Phone</p>
                <p className="mt-1 text-sm text-gray-900">{selectedAdoption.applicantPhone || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Housing Type</p>
                <p className="mt-1 text-sm text-gray-900">{selectedAdoption.housingType || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Has Experience</p>
                <p className="mt-1 text-sm text-gray-900">{selectedAdoption.hasExperience ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedAdoption.status} />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Animal</p>
                <p className="mt-1 text-sm text-gray-900">{selectedAdoption.animal?.name || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500">Date Applied</p>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(selectedAdoption.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Address</p>
              <p className="mt-1 text-sm text-gray-900">{selectedAdoption.address || '-'}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Reason for Adoption</p>
              <p className="mt-1 text-sm text-gray-900">{selectedAdoption.reason || '-'}</p>
            </div>

            {/* Quick status update in modal */}
            <div className="border-t border-gray-200 pt-4">
              <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                Update Status
              </label>
              <select
                value={selectedAdoption.status}
                onChange={(e) => {
                  updateStatus(selectedAdoption.id, e.target.value);
                  setSelectedAdoption({
                    ...selectedAdoption,
                    status: e.target.value as AdoptionApplication['status'],
                  });
                }}
                className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              >
                {ADOPTION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
