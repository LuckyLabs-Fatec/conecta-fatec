import { ReactNode } from 'react';
import { AlertCircle, Inbox } from 'lucide-react';

/** Card-shaped placeholders matching the 3-column card grid. */
export const DashboardSkeleton = ({ label, count = 6 }: { label: string; count?: number }) => (
  <div role="status" aria-label={label} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="animate-pulse rounded-[30px] border border-[var(--cps-gray-light)] bg-white p-6">
        <div className="mb-4 h-5 w-24 rounded-full bg-[var(--cps-gray-hover)]" />
        <div className="mb-2 h-5 w-3/4 rounded-full bg-[var(--cps-gray-hover)]" />
        <div className="mb-1 h-3 w-full rounded-full bg-[var(--cps-silver-base)]" />
        <div className="mb-6 h-3 w-5/6 rounded-full bg-[var(--cps-silver-base)]" />
        <div className="h-3 w-1/2 rounded-full bg-[var(--cps-silver-base)]" />
      </div>
    ))}
    <span className="sr-only">{label}...</span>
  </div>
);

interface DashboardEmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

export const DashboardEmptyState = ({ title, description, action, tone = 'neutral' }: DashboardEmptyStateProps) => {
  const Icon = tone === 'error' ? AlertCircle : Inbox;

  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className="flex flex-col items-center rounded-[30px] border border-dashed border-[var(--cps-gray-light)] bg-white px-6 py-14 text-center"
    >
      <span className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${tone === 'error' ? 'bg-[var(--cps-feedback-cancelled-light)] text-[var(--cps-feedback-cancelled)]' : 'bg-[var(--cps-silver-base)] text-[var(--cps-blue-base)]'}`}>
        <Icon size={28} aria-hidden="true" />
      </span>
      <h3 className="mb-1 text-lg font-semibold text-[var(--cps-blue-base)]">{title}</h3>
      {description && <p className="max-w-md text-sm text-[var(--cps-gray-text)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
