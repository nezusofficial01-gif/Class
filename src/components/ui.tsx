import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatDateID } from '@/lib/dateUtils';

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-[22px] font-bold leading-tight dark:text-slate-100 md:text-2xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-ink-soft dark:text-slate-400">{subtitle}</p>}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-card border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted dark:bg-slate-800">
        <Icon size={20} strokeWidth={1.8} className="text-ink-soft dark:text-slate-400" />
      </div>
      <p className="text-sm font-semibold dark:text-slate-200">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-ink-soft dark:text-slate-400">{description}</p>
    </div>
  );
}

/** Tanggal entri termuda (dari createdAt) sebagai "Terakhir diperbarui". */
export function LastUpdatedFooter() {
  const { tasks, materials, announcements } = useData();
  const newest = Math.max(
    0,
    ...tasks.map((t) => t.createdAt),
    ...materials.map((m) => m.createdAt),
    ...announcements.map((a) => a.createdAt)
  );

  if (!newest) return null;
  const iso = new Date(newest);
  const y = iso.getFullYear();
  const m = String(iso.getMonth() + 1).padStart(2, '0');
  const d = String(iso.getDate()).padStart(2, '0');

  return (
    <footer className="mt-10 border-t border-line pt-4 text-xs text-ink-soft dark:border-slate-800 dark:text-slate-500">
      Terakhir diperbarui {formatDateID(`${y}-${m}-${d}`, true)}
    </footer>
  );
}
