import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useSearch, matchesQuery } from '@/context/SearchContext';
import { daysUntil } from '@/lib/dateUtils';
import { Card, EmptyState, LastUpdatedFooter, PageTitle } from '@/components/ui';
import { useOwner } from '@/context/OwnerContext';
import { AddButton, DeleteButton, EditButton } from '@/components/owner/OwnerButtons';

export default function CoursesPage() {
  const { courses, tasks, deleteCourse } = useData();
  const { query } = useSearch();
  const { isOwner, editMode } = useOwner();
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      courses
        .filter((c) => matchesQuery(query, c.name, c.lecturer, c.schedule))
        .map((c) => ({
          ...c,
          activeTasks: tasks.filter((t) => t.courseId === c.id && daysUntil(t.dueDate) >= 0).length,
        })),
    [courses, tasks, query]
  );

  return (
    <div>
      <PageTitle
        title="Mata Kuliah"
        subtitle={`Daftar mata kuliah semester 5 beserta dosen dan jadwal kuliah (${courses.length} mata kuliah).`}
      />

      {isOwner && editMode && (
        <div className="mb-4">
          <AddButton kind="course" label="Tambah mata kuliah" />
        </div>
      )}

      {rows.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada mata kuliah"
          description="Daftar mata kuliah semester ini belum tersedia atau tidak cocok dengan pencarian."
        />
      ) : (
        <div className="space-y-2">
          {rows.map((c) => (
            <Card key={c.id} className="flex flex-col gap-3 !p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold dark:text-slate-100">{c.name}</p>
                <p className="mt-0.5 text-[13px] text-ink-soft dark:text-slate-400">
                  {c.lecturer} · {c.schedule}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="inline-flex w-fit items-center rounded-full border border-line bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink-soft dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {c.activeTasks} tugas aktif
                </span>
                {isOwner && editMode && (
                  <>
                    <EditButton kind="course" id={c.id} />
                    <DeleteButton
                      id={c.id}
                      title="Hapus mata kuliah?"
                      message={`Mata kuliah "${c.name}" akan dihapus permanen. Tugas dan materi yang terhubung tidak ikut terhapus, tetapi tidak lagi punya nama mata kuliah.`}
                      busy={busyId === c.id}
                      onConfirm={() => {
                        setBusyId(c.id);
                        deleteCourse(c.id).finally(() => setBusyId(null));
                      }}
                    />
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <LastUpdatedFooter />
    </div>
  );
}
