'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { SurrenderRequest } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

const SURRENDER_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED'] as const;

export default function AdminSurrendersPage() {
  const [surrenders, setSurrenders] = useState<SurrenderRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchSurrenders();
  }, []);

  const fetchSurrenders = async () => {
    try {
      const { data } = await api.get('/surrenders');
      setSurrenders(Array.isArray(data) ? data : data.surrenders || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load surrender requests');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await api.patch(`/surrenders/${id}/status`, { status });
      setSurrenders((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, status: status as SurrenderRequest['status'] } : s
        )
      );
      toast.success('Surrender request status updated');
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
        <h1 className="text-2xl font-bold text-gray-900">Surrender Requests</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage dog surrender requests from owners.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Owner Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Dog Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Dog Breed
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Reason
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
            {surrenders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">
                  No surrender requests found.
                </td>
              </tr>
            ) : (
              surrenders.map((surrender) => (
                <tr key={surrender.id} className="transition-colors hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    {surrender.ownerName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {surrender.dogName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {surrender.dogBreed || '-'}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-sm text-gray-700" title={surrender.reason}>
                    {surrender.reason.length > 50
                      ? surrender.reason.slice(0, 50) + '...'
                      : surrender.reason}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <StatusBadge status={surrender.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(surrender.createdAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <select
                      value={surrender.status}
                      onChange={(e) => updateStatus(surrender.id, e.target.value)}
                      disabled={updatingId === surrender.id}
                      className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
                    >
                      {SURRENDER_STATUSES.map((s) => (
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
    </div>
  );
}
