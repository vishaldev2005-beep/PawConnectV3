'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { Animal } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const ANIMAL_STATUSES = ['AVAILABLE', 'ADOPTION_PENDING', 'ADOPTED', 'IN_CARE'] as const;
type AnimalStatus = (typeof ANIMAL_STATUSES)[number];

const STATUS_FILTER_OPTIONS: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Available', value: 'AVAILABLE' },
  { label: 'Adoption Pending', value: 'ADOPTION_PENDING' },
  { label: 'Adopted', value: 'ADOPTED' },
  { label: 'In Care', value: 'IN_CARE' },
];

export default function AdminAnimalsPage() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    fetchAnimals();
  }, [statusFilter]);

  const fetchAnimals = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : { status: 'ALL' };
      const { data } = await api.get('/animals', { params });
      setAnimals(Array.isArray(data) ? data : data.animals || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load animals');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await api.patch(`/animals/${id}/status`, { status });
      setAnimals((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: status as AnimalStatus } : a
        )
      );
      toast.success('Animal status updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const viewAnimal = async (id: string) => {
    setDetailLoading(true);
    setSelectedAnimal(null);
    try {
      const { data } = await api.get(`/animals/${id}`);
      setSelectedAnimal(data);
    } catch {
      toast.error('Failed to load animal details');
    } finally {
      setDetailLoading(false);
    }
  };

  const deleteAnimal = async (id: string) => {
    if (!confirm('Are you sure you want to delete this animal? This action cannot be undone.')) {
      return;
    }
    try {
      await api.delete(`/animals/${id}`);
      setAnimals((prev) => prev.filter((a) => a.id !== id));
      toast.success('Animal deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete animal');
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Animals</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage animals in the system.
          </p>
        </div>
        <Link href="/admin/animals/new">
          <Button>+ Add Animal</Button>
        </Link>
      </div>

      {/* Status Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === opt.value
                ? 'bg-amber-500 text-white'
                : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-100'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Image
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Breed
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Age
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Gender
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {animals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">
                    No animals found.
                  </td>
                </tr>
              ) : (
                animals.map((animal) => (
                  <tr key={animal.id} className="transition-colors hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {animal.imageUrl ? (
                        <img
                          src={animal.imageUrl}
                          alt={animal.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium">
                      <button
                        onClick={() => viewAnimal(animal.id)}
                        className="text-amber-600 hover:text-amber-700 hover:underline font-semibold"
                      >
                        {animal.name}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                      {animal.breed || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                      {animal.estimatedAge || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                      {animal.gender || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <StatusBadge status={animal.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <select
                          value={animal.status}
                          onChange={(e) => updateStatus(animal.id, e.target.value)}
                          disabled={updatingId === animal.id}
                          className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
                        >
                          {ANIMAL_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                        <Link href={`/admin/animals/new?edit=${animal.id}`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => deleteAnimal(animal.id)}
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
      )}

      {/* Animal Detail Modal */}
      <Modal
        open={selectedAnimal !== null || detailLoading}
        onClose={() => setSelectedAnimal(null)}
        title={detailLoading ? 'Loading...' : selectedAnimal?.name || 'Animal Details'}
        size="xl"
      >
        {detailLoading ? (
          <div className="flex justify-center py-8">
            <Spinner size="lg" />
          </div>
        ) : selectedAnimal ? (
          <div className="space-y-5 max-h-[70vh] overflow-y-auto">
            {/* Image */}
            {selectedAnimal.imageUrl && (
              <div className="relative w-full h-56 rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={selectedAnimal.imageUrl}
                  alt={selectedAnimal.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 600px) 100vw, 600px"
                />
              </div>
            )}

            {/* Status */}
            <div className="flex items-center gap-3">
              <StatusBadge status={selectedAnimal.status} />
              <span className="text-xs text-gray-400">
                Added {new Date(selectedAnimal.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}
              </span>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {selectedAnimal.breed && (
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">Breed</p>
                  <p className="text-sm text-gray-900">{selectedAnimal.breed}</p>
                </div>
              )}
              {selectedAnimal.estimatedAge && (
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">Age</p>
                  <p className="text-sm text-gray-900">{selectedAnimal.estimatedAge}</p>
                </div>
              )}
              {selectedAnimal.gender && (
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">Gender</p>
                  <p className="text-sm text-gray-900">{selectedAnimal.gender}</p>
                </div>
              )}
              {selectedAnimal.weight != null && (
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">Weight</p>
                  <p className="text-sm text-gray-900">{selectedAnimal.weight} kg</p>
                </div>
              )}
              {selectedAnimal.color && (
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">Color</p>
                  <p className="text-sm text-gray-900">{selectedAnimal.color}</p>
                </div>
              )}
              {selectedAnimal.healthStatus && (
                <div>
                  <p className="text-xs font-medium uppercase text-gray-400">Health</p>
                  <p className="text-sm text-gray-900">{selectedAnimal.healthStatus}</p>
                </div>
              )}
            </div>

            {/* Description */}
            {selectedAnimal.description && (
              <div>
                <p className="text-xs font-medium uppercase text-gray-400 mb-1">Description</p>
                <p className="text-sm text-gray-700 leading-relaxed">{selectedAnimal.description}</p>
              </div>
            )}

            {/* Adoption Applications */}
            {selectedAnimal.adoptionApplications && selectedAnimal.adoptionApplications.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase text-gray-400 mb-2">
                  Adoption Applications ({selectedAnimal.adoptionApplications.length})
                </p>
                <div className="space-y-2">
                  {selectedAnimal.adoptionApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between rounded-md border border-gray-100 bg-gray-50 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{app.applicantName}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(app.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                          })}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
              <Link href={`/admin/animals/new?edit=${selectedAnimal.id}`}>
                <Button size="sm">Edit Animal</Button>
              </Link>
              <Link href={`/adoptions/${selectedAnimal.id}`} target="_blank">
                <Button variant="outline" size="sm">View Public Page</Button>
              </Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
