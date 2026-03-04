import { ReactNode } from 'react';

type BadgeVariant =
  | 'yellow'
  | 'green'
  | 'red'
  | 'blue'
  | 'purple'
  | 'gray'
  | 'amber';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  green: 'bg-green-100 text-green-800 border-green-200',
  red: 'bg-red-100 text-red-800 border-red-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  purple: 'bg-purple-100 text-purple-800 border-purple-200',
  gray: 'bg-gray-100 text-gray-800 border-gray-200',
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
};

/**
 * Map common status strings to badge color variants.
 */
const statusVariantMap: Record<string, BadgeVariant> = {
  // Stray reports
  PENDING: 'yellow',
  ACKNOWLEDGED: 'blue',
  IN_PROGRESS: 'blue',
  IN_MEDICAL_CARE: 'purple',
  RESCUED: 'green',
  CLOSED: 'red',

  // Adoption / surrender
  UNDER_REVIEW: 'blue',
  APPROVED: 'green',
  REJECTED: 'red',
  COMPLETED: 'green',

  // Animals
  AVAILABLE: 'green',
  ADOPTED: 'purple',
  IN_SHELTER: 'blue',

  // Donations
  SUCCESS: 'green',
  FAILED: 'red',

  // Stories
  DRAFT: 'gray',
  PUBLISHED: 'green',

  // Roles
  ADMIN: 'amber',
  USER: 'gray',
};

function getVariantForStatus(status: string): BadgeVariant {
  return statusVariantMap[status] || 'gray';
}

function Badge({ children, variant, className = '' }: BadgeProps) {
  const resolvedVariant =
    variant || (typeof children === 'string' ? getVariantForStatus(children) : 'gray');

  return (
    <span
      className={`
        inline-flex items-center rounded-full border px-2.5 py-0.5
        text-xs font-medium
        ${variantClasses[resolvedVariant]}
        ${className}
      `.trim()}
    >
      {children}
    </span>
  );
}

/**
 * Convenience component: pass a status string and it automatically picks the color.
 */
function StatusBadge({ status, className }: { status: string; className?: string }) {
  const label = status.replace(/_/g, ' ');
  return (
    <Badge variant={getVariantForStatus(status)} className={className}>
      {label}
    </Badge>
  );
}

export { Badge, StatusBadge, getVariantForStatus };
export type { BadgeProps, BadgeVariant };
