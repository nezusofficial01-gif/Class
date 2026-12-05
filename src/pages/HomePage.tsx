import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarClock, ClipboardList, Megaphone } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useSearch, matchesQuery } from '@/context/SearchContext';
import { daysUntil, formatDateID, greeting, todayISO } from '@/lib/dateUtils';
import { Card, EmptyState, LastUpdatedFooter, PageTitle } from '@/components/ui';
import { ClickableTaskRow } from '@/components/ClickableTaskRow';

export default function HomePage() {
  const { courses, tasks, announcements, courseName } = useData();
  const { query } = useSearch();

  const filteredTasks = useMemo(
    () => tasks.filter((t) => matchesQuery(query, t.title, courseName(t.courseId), t.notes)),
    [tasks, query, courseName]
  );
  const filteredAnnouncements = useMemo(
    () => announcements.filter((a) => matchesQuery(query, a.title, a.body)),
    [announcements, query]
  );

  const stats = useMemo(() => {
    const activeTasks = tasks.filter((t) => daysUntil(t.dueDate) >= 0);
    const weekAhead = activeTasks.filter((t) => daysUntil(t.dueDate) <= 7);
    return {
      courses: courses.length,
      activeTasks: activeTasks.length,
      week: weekAhead.length,
    };
  }, [courses, tasks]);

  const nearest = useMemo(
    () =>
      filteredTasks
        .filter((t) => daysUntil(t.dueDate) >= 0)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 3),
    [filteredTasks],
  );

  const latestAnnouncements = useMemo(
    () => [...filteredAnnouncements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
    [filteredAnnouncements]
  );

  const statCards = [
    { icon: BookOpen, label: 'Mata kuliah', value: stats.courses },
    { icon: ClipboardList, label: 'Tugas aktif', value: stats.activeTasks },
    { icon: CalendarClock, label: 'Deadline 7 hari ke depan', value: stats.week },
  ];

  return (
    <div>
      <PageTitle
        title={`${greeting()}, mahasiswa Teknik Industri!`}
        subtitle={`Hari ini ${formatDateID(todayISO(), true)} · Semester 5`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {statCards.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700 dark:bg-teal-950/40 dark:text-teal-300">
              <Icon size={18} strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-2xl font-bold leading-none dark:text-slate-100">{value}</p>
              <p className="mt-1.5 text-[13px] text-ink-soft dark:text-slate-400">{label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold dark:text-slate-100">Deadline terdekat</h2>
            <Link
              to="/tugas"
              className="flex items-center gap-1 text-[13px] font-medium text-primary-700 hover:underline dark:text-teal-300"
            >
              Lihat semua <ArrowRight size={14} strokeWidth={1.8} />
            </Link>
          </div>
          {nearest.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Tidak ada tugas aktif"
              description="Tidak ada tugas aktif yang cocok dengan pencarian."
            />
          ) : (
            <ul className="space-y-2">
              {nearest.map((t) => (
                <li key={t.id} className="py-1">
                  <ClickableTaskRow task={t} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold dark:text-slate-100">Pengumuman terbaru</h2>
            <Link
              to="/pengumuman"
              className="flex items-center gap-1 text-[13px] font-medium text-primary-700 hover:underline dark:text-teal-300"
            >
              Lihat semua <ArrowRight size={14} strokeWidth={1.8} />
            </Link>
          </div>
          {latestAnnouncements.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="Belum ada pengumuman"
              description="Tidak ada pengumuman yang cocok dengan pencarian."
            />
          ) : (
            <ul className="divide-y divide-line dark:divide-slate-800">
              {latestAnnouncements.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium dark:text-slate-100">{a.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft dark:text-slate-400">
                      {a.body}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-ink-soft dark:text-slate-400 sm:text-right">
                    {formatDateID(a.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <LastUpdatedFooter />
    </div>
  );
}
