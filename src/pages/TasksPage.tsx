import { useMemo, useState } from 'react';
import type { Task } from '@/data/types';
import { useData } from '@/context/DataContext';
import { useSearch } from '@/context/SearchContext';
import { matchesQuery } from '@/context/SearchContext';
import { daysUntil, dueLabel } from '@/lib/dateUtils';
import { EmptyState, LastUpdatedFooter, PageTitle } from '@/components/ui';
import { ClipboardList, Filter } from 'lucide-react';
import { useOwner } from '@/context/OwnerContext';
import { AddButton } from '@/components/owner/OwnerButtons';
import { ClickableTaskRow } from '@/components/ClickableTaskRow';

export type StatusFilter = 'semua' | 'aktif' | 'lewat';

export const isActiveTask = (t: Task) => daysUntil(t.dueDate) >= 0;

export function StatusBadge({ dateISO }: { dateISO: string }) {
  const label = dueLabel(dateISO);
  const toneClass = {
    danger: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900',
    urgent: 'bg-primary-700 text-white border-primary-700 dark:bg-teal-900 dark:border-teal-900 dark:text-teal-50',
    warning: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
    success: 'bg-primary-50 text-primary-700 border-primary-100 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900',
    muted: 'bg-surface-muted text-ink-soft border-line dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  }[label.tone];
  return <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClass}`}>{label.text}</span>;
}

const statusTabs: { key: StatusFilter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'aktif', label: 'Aktif' },
  { key: 'lewat', label: 'Lewat' },
];

export default function TasksPage() {
  const { tasks, courseName, courses: courseOptionsAll } = useData();
  const { isOwner, editMode } = useOwner();
  const { query } = useSearch();
  const [status, setStatus] = useState<StatusFilter>('semua');
  const [courseId, setCourseId] = useState<string>('semua');

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => (status === 'semua' ? true : status === 'aktif' ? isActiveTask(t) : !isActiveTask(t)))
      .filter((t) => (courseId === 'semua' ? true : t.courseId === courseId))
      .filter((t) => matchesQuery(query, t.title, courseName(t.courseId), t.notes))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks, status, courseId, query, courseName]);

  const active = filtered.filter(isActiveTask);
  const overdue = filtered.filter((t) => !isActiveTask(t));

  const pill = (activeTab: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
      activeTab
        ? 'border-primary-100 bg-primary-50 text-primary-700 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300'
        : 'border-line bg-white text-ink-soft hover:bg-surface-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  const renderRow = (t: Task, dimmed: boolean) => (
    <li key={t.id} className="relative">
      <ClickableTaskRow task={t} dimmed={dimmed} />
    </li>
  );

  return (
    <div>
      <PageTitle
        title="Tugas"
        subtitle={`Daftar tugas semester 5, diurutkan berdasarkan jatuh tempo (${tasks.length} tugas).`}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2">
          {statusTabs.map((s) => (
            <button key={s.key} onClick={() => setStatus(s.key)} className={pill(status === s.key)}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto flex items-center gap-2">
          <div className="relative">
            <Filter
              size={15}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            />
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="appearance-none rounded-full border border-line bg-white py-1.5 pl-8 pr-8 text-[13px] font-medium text-ink focus:border-primary-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="semua">Semua mata kuliah</option>
              {courseOptionsAll.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          {isOwner && editMode && <AddButton kind="task" label="Tambah" />}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Tidak ada tugas"
          description="Tidak ada tugas yang cocok dengan pencarian atau filter saat ini."
        />
      ) : (
        <>
          {active.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                Aktif ({active.length})
              </h2>
              <ul className="space-y-2">{active.map((t) => renderRow(t, false))}</ul>
            </section>
          )}
          {overdue.length > 0 && (
            <section className={active.length > 0 ? 'mt-6' : ''}>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                Sudah lewat ({overdue.length})
              </h2>
              <ul className="space-y-2">{overdue.map((t) => renderRow(t, true))}</ul>
            </section>
          )}
        </>
      )}

      <LastUpdatedFooter />
    </div>
  );
}
