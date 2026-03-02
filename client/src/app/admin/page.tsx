'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { DashboardStats } from '@/types';
import { StatCard } from '@/components/cards/StatCard';
import { Spinner } from '@/components/ui/Spinner';
import { StatusBadge } from '@/components/ui/Badge';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get<DashboardStats>('/admin/stats');
      setStats(data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard stats');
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

  if (!stats) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-gray-500">
        <p className="text-lg font-medium">Failed to load dashboard</p>
        <button
          onClick={fetchStats}
          className="mt-3 text-sm text-amber-600 underline hover:text-amber-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back, {user?.name}. Here is an overview of PawConnect.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Reports"
          value={stats.reports.total}
          icon="📋"
          description={`${stats.reports.pending} pending`}
          color="amber"
        />
        <StatCard
          label="Animals Available"
          value={stats.animals.available}
          icon="🐾"
          description={`${stats.animals.total} total`}
          color="green"
        />
        <StatCard
          label="Pending Adoptions"
          value={stats.adoptions.pending}
          icon="🏠"
          description={`${stats.adoptions.total} total`}
          color="blue"
        />
        <StatCard
          label="Total Donations"
          value={`₹${stats.donations.totalAmount.toLocaleString('en-IN')}`}
          icon="💰"
          description={`${stats.donations.totalCount} donations`}
          color="purple"
        />
        <StatCard
          label="Pending Surrenders"
          value={stats.surrenders.pending}
          icon="📝"
          description={`${stats.surrenders.total} total`}
          color="red"
        />
        <StatCard
          label="Published Stories"
          value={stats.stories.published}
          icon="📖"
          color="indigo"
        />
      </div>

      {/* Recent Activity */}
      <div className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-3">
        {/* Recent Reports */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Reports</h2>
          {stats.recent.reports.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">No recent reports</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-semibold uppercase text-gray-500">
                    <th className="pb-2 pr-3">Case ID</th>
                    <th className="pb-2 pr-3">Status</th>
                    <th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recent.reports.slice(0, 5).map((report: any) => (
                    <tr key={report.id}>
                      <td className="py-2 pr-3 font-medium text-gray-700">
                        {report.caseId}
                      </td>
                      <td className="py-2 pr-3">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="py-2 text-gray-500">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Adoptions */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Adoptions</h2>
          {stats.recent.adoptions.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">No recent adoptions</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-semibold uppercase text-gray-500">
                    <th className="pb-2 pr-3">Applicant</th>
                    <th className="pb-2 pr-3">Status</th>
                    <th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recent.adoptions.slice(0, 5).map((adoption: any) => (
                    <tr key={adoption.id}>
                      <td className="py-2 pr-3 font-medium text-gray-700">
                        {adoption.applicantName}
                      </td>
                      <td className="py-2 pr-3">
                        <StatusBadge status={adoption.status} />
                      </td>
                      <td className="py-2 text-gray-500">
                        {new Date(adoption.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Donations */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Donations</h2>
          {stats.recent.donations.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">No recent donations</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-xs font-semibold uppercase text-gray-500">
                    <th className="pb-2 pr-3">Donor</th>
                    <th className="pb-2 pr-3">Amount</th>
                    <th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {stats.recent.donations.slice(0, 5).map((donation: any) => (
                    <tr key={donation.id}>
                      <td className="py-2 pr-3 font-medium text-gray-700">
                        {donation.donorName || donation.donor?.name || 'Anonymous'}
                      </td>
                      <td className="py-2 pr-3 font-semibold text-green-600">
                        ₹{donation.amount?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 text-gray-500">
                        {new Date(donation.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
