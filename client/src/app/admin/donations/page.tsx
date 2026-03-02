'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Donation } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { StatCard } from '@/components/cards/StatCard';
import toast from 'react-hot-toast';

interface DonationStats {
  totalAmount: number;
  totalCount: number;
}

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donationStats, setDonationStats] = useState<DonationStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [donationsRes, statsRes] = await Promise.all([
        api.get('/donations'),
        api.get('/donations/stats'),
      ]);
      setDonations(
        Array.isArray(donationsRes.data) ? donationsRes.data : donationsRes.data.donations || []
      );
      setDonationStats(statsRes.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load donations');
    } finally {
      setLoading(false);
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
        <h1 className="text-2xl font-bold text-gray-900">Donations</h1>
        <p className="mt-1 text-sm text-gray-500">
          View all donations received by PawConnect.
        </p>
      </div>

      {/* Stats */}
      {donationStats && (
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2 max-w-lg">
          <StatCard
            label="Total Amount"
            value={`₹${donationStats.totalAmount.toLocaleString('en-IN')}`}
            icon="💰"
            color="green"
          />
          <StatCard
            label="Total Donations"
            value={donationStats.totalCount}
            icon="🎁"
            color="purple"
          />
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Donor Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Amount
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Message
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {donations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                  No donations found.
                </td>
              </tr>
            ) : (
              donations.map((donation) => (
                <tr key={donation.id} className="transition-colors hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                    {donation.donorName || donation.donor?.name || 'Anonymous'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">
                    {donation.donorEmail || donation.donor?.email || '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-green-600">
                    ₹{donation.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <StatusBadge status={donation.status} />
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-sm text-gray-700" title={donation.message || ''}>
                    {donation.message
                      ? donation.message.length > 40
                        ? donation.message.slice(0, 40) + '...'
                        : donation.message
                      : '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {new Date(donation.createdAt).toLocaleDateString()}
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
