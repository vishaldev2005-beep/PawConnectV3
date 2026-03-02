'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { Animal } from '@/types';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUpload } from '@/components/upload/ImageUpload';
import toast from 'react-hot-toast';

const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
];

export default function AdminAnimalFormPageWrapper() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><Spinner size="lg" /></div>}>
      <AdminAnimalFormPage />
    </Suspense>
  );
}

function AdminAnimalFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditing = Boolean(editId);

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    breed: '',
    estimatedAge: '',
    gender: '',
    weight: '',
    color: '',
    healthStatus: '',
    description: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (editId) {
      fetchAnimal(editId);
    }
  }, [editId]);

  const fetchAnimal = async (id: string) => {
    try {
      const { data } = await api.get<Animal>(`/animals/${id}`);
      setForm({
        name: data.name || '',
        breed: data.breed || '',
        estimatedAge: data.estimatedAge || '',
        gender: data.gender || '',
        weight: data.weight ? String(data.weight) : '',
        color: data.color || '',
        healthStatus: data.healthStatus || '',
        description: data.description || '',
        imageUrl: data.imageUrl || '',
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load animal data');
      router.push('/admin/animals');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error('Name is required');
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
      if (isEditing) {
        await api.put(`/animals/${editId}`, payload);
        toast.success('Animal updated successfully');
      } else {
        await api.post('/animals', payload);
        toast.success('Animal added successfully');
      }
      router.push('/admin/animals');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save animal');
    } finally {
      setSubmitting(false);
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
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Animal' : 'Add New Animal'}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEditing
            ? 'Update the animal information below.'
            : 'Fill in the details to add a new animal to the system.'}
        </p>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Name *"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g., Buddy"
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
            rows={4}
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
          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" loading={submitting}>
              {isEditing ? 'Update Animal' : 'Add Animal'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/admin/animals')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
