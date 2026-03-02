import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: boolean;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
}

const shadowClasses = {
  none: '',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
};

function Card({
  children,
  className = '',
  padding = true,
  shadow = 'md',
}: CardProps) {
  return (
    <div
      className={`
        rounded-lg border border-gray-200 bg-white
        ${shadowClasses[shadow]}
        ${padding ? 'p-6' : ''}
        ${className}
      `.trim()}
    >
      {children}
    </div>
  );
}

/* ------------------------------ CardHeader ------------------------------ */

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

function CardHeader({ title, description, action, className = '' }: CardHeaderProps) {
  return (
    <div className={`flex items-center justify-between border-b border-gray-200 pb-4 mb-4 ${className}`.trim()}>
      <div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export { Card, CardHeader };
export type { CardProps, CardHeaderProps };
