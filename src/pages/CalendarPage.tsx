import { useMemo } from 'react';
import { CalendarDays } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useSearch, matchesQuery } from '@/context/SearchContext';
import { EmptyState, LastUpdatedFooter, PageTitle } from '@/components/ui';
import { ClickableTaskRow } from '@/components/ClickableTaskRow';
import type { Task } from '@/data/types';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function CalendarPage() {
  const { tasks, courseName } = useData();
  const { query } = useSearch();

  const filtered = useMemo(
    () => tasks.filter((t) => matchesQuery(query, t.title, courseName(t.courseId), t.notes)),
    [tasks, query, courseName]
  );

  const groups = useMemo(() => {
    const byMonth = new Map<string, Task[]>();
    [...filtered]
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .forEach((t) => {
        const key = t.dueDate.slice(0, 7); // YYYY-MM
        if (!byMonth.has(key)) byMonth.set(key, []);
        byMonth.get(key)!.push(t);
      });
    return [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div>
      <PageTitle
        title="Kalender"
        subtitle="Seluruh deadline tugas dikelompokkan berdasarkan bulan jatuh tempo."
      />

      {groups.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Belum ada deadline"
          description="Belum ada deadline yang cocok dengan pencarian, atau belum ada jadwal tercatat."
        />
      ) : (
        <div className="space-y-6">
          {groups.map(([monthKey, monthTasks]) => {
            const [y, m] = monthKey.split('-').map(Number);
            return (
              <section key={monthKey}>
                <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                  {MONTH_NAMES[m - 1]} {y}
                </h2>
                <ul className="space-y-2">
                  {monthTasks.map((t) => (
                    <li key={t.id}>
                      <ClickableTaskRow task={t} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <LastUpdatedFooter />
    </div>
  );
}
