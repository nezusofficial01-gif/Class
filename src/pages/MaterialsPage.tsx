import { useMemo, useState } from 'react';
import { ExternalLink, FileText, ShieldAlert } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useSearch, matchesQuery } from '@/context/SearchContext';
import { EmptyState, LastUpdatedFooter, PageTitle } from '@/components/ui';
import { useOwner } from '@/context/OwnerContext';
import { AddButton, DeleteButton, EditButton } from '@/components/owner/OwnerButtons';

// Hanya URL https yang diterima; selain itu baris tidak bisa dibuka.
const isSafeUrl = (url: string) => {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
};

export default function MaterialsPage() {
  const { courses, materials, deleteMaterial } = useData();
  const { query } = useSearch();
  const { isOwner, editMode } = useOwner();
  const [courseId, setCourseId] = useState<string>('semua');
  const [busyId, setBusyId] = useState<string | null>(null);

  const groups = useMemo(() => {
    return courses
      .map((c) => ({
        course: c,
        items: materials
          .filter((m) => m.courseId === c.id && (courseId === 'semua' || m.courseId === courseId))
          .filter((m) => matchesQuery(query, m.title, m.category, c.name))
          .filter((m) => isSafeUrl(m.driveUrl)),
      }))
      .filter((g) => g.items.length > 0);
  }, [courses, materials, courseId, query]);

  const shown = groups.reduce((n, g) => n + g.items.length, 0);

  const pill = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
      active
        ? 'border-primary-100 bg-primary-50 text-primary-700 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300'
        : 'border-line bg-white text-ink-soft hover:bg-surface-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  return (
    <div>
      <PageTitle
        title="Materi"
        subtitle="Kumpulan materi kuliah (Google Drive) dikelompokkan per mata kuliah. Link terbuka di tab baru."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setCourseId('semua')} className={pill(courseId === 'semua')}>
          Semua mata kuliah
        </button>
        {courses.map((c) => (
          <button key={c.id} onClick={() => setCourseId(c.id)} className={pill(courseId === c.id)}>
            {c.name}
          </button>
        ))}
        {isOwner && editMode && (
          <span className="ml-auto">
            <AddButton kind="material" label="Tambah materi" />
          </span>
        )}
      </div>

      {shown === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum ada materi"
          description="Materi untuk pilihan ini belum diunggah atau tidak cocok dengan pencarian."
        />
      ) : (
        <div className="space-y-6">
          {groups.map(({ course, items }) => (
            <section key={course.id}>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                {course.name}
                {items[0]?.category ? ` · ${items[0].category}` : ''}
              </h2>
              <ul className="space-y-2">
                {items.map((m) => (
                  <li key={m.id}>
                    <div className="group flex items-center justify-between gap-3 rounded-card border border-line bg-white px-4 py-3.5 transition-colors dark:border-slate-800 dark:bg-slate-900">
                      <a
                        href={m.driveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-w-0 flex-1 items-center gap-3"
                      >
                        <FileText size={17} strokeWidth={1.8} className="shrink-0 text-primary-700 dark:text-teal-300" />
                        <span className="truncate text-sm font-medium dark:text-slate-100">{m.title}</span>
                      </a>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <a
                          href={m.driveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded p-1.5 text-ink-soft opacity-0 transition-opacity hover:text-ink group-hover:opacity-100 dark:text-slate-400 dark:hover:text-slate-200"
                          title="Buka di tab baru"
                        >
                          <ExternalLink size={15} strokeWidth={1.8} />
                        </a>
                        {isOwner && editMode && (
                          <>
                            <EditButton kind="material" id={m.id} />
                            <DeleteButton
                              id={m.id}
                              title="Hapus materi?"
                              message={`Materi "${m.title}" akan dihapus permanen.`}
                              busy={busyId === m.id}
                              onConfirm={() => {
                                setBusyId(m.id);
                                deleteMaterial(m.id).finally(() => setBusyId(null));
                              }}
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-start gap-2 text-[13px] text-ink-soft dark:text-slate-400">
        <ShieldAlert size={16} strokeWidth={1.8} className="mt-0.5 shrink-0" />
        <p>Hanya tautan dengan alamat https yang dapat dibuka untuk keamanan bersama.</p>
      </div>

      <LastUpdatedFooter />
    </div>
  );
}
