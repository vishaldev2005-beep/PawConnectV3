'use client';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: string;
  description?: string;
  color?: string;
}

const colorMap: Record<string, { bg: string; text: string; ring: string }> = {
  amber: { bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-200' },
  green: { bg: 'bg-green-50', text: 'text-green-600', ring: 'ring-green-200' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', ring: 'ring-blue-200' },
  purple: {
    bg: 'bg-purple-50',
    text: 'text-purple-600',
    ring: 'ring-purple-200',
  },
  red: { bg: 'bg-red-50', text: 'text-red-600', ring: 'ring-red-200' },
  indigo: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-600',
    ring: 'ring-indigo-200',
  },
};

export function StatCard({
  label,
  value,
  icon,
  description,
  color = 'amber',
}: StatCardProps) {
  const scheme = colorMap[color] || colorMap.amber;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ring-1 ${scheme.bg} ${scheme.ring}`}
        >
          <span className="text-2xl" role="img" aria-label={label}>
            {icon}
          </span>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className={`mt-1 text-2xl font-bold ${scheme.text}`}>{value}</p>
          {description && (
            <p className="mt-0.5 text-xs text-gray-400">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
