import { useMemo, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useSearch, matchesQuery } from '@/context/SearchContext';
import { formatDateID } from '@/lib/dateUtils';
import { EmptyState, LastUpdatedFooter, PageTitle } from '@/components/ui';
import { useOwner } from '@/context/OwnerContext';
import { AddButton, DeleteButton, EditButton } from '@/components/owner/OwnerButtons';

export default function AnnouncementsPage() {
  const { announcements, deleteAnnouncement } = useData();
  const { query } = useSearch();
  const { isOwner, editMode } = useOwner();
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(
    () => announcements.filter((a) => matchesQuery(query, a.title, a.body)),
    [announcements, query]
  );

  return (
    <div>
      <PageTitle
        title="Pengumuman"
        subtitle="Pengumuman terbaru ditampilkan paling atas."
      />

      {isOwner && editMode && (
        <div className="mb-4 flex justify-end">
          <AddButton kind="announcement" label="Tambah pengumuman" />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="Belum ada pengumuman"
          description="Pengumuman tidak ditemukan atau belum ada pengumuman terbit."
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((a) => (
            <li
              key={a.id}
              className="rounded-card border border-line bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <p className="text-sm font-semibold dark:text-slate-100">{a.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft dark:text-slate-400">{a.body}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 sm:mt-0.5">
                  <span className="text-xs text-ink-soft dark:text-slate-400 sm:text-right">
                    {formatDateID(a.date, true)}
                  </span>
                  {isOwner && editMode && (
                    <>
                      <EditButton kind="announcement" id={a.id} />
                      <DeleteButton
                        id={a.id}
                        title="Hapus pengumuman?"
                        message={`Pengumuman "${a.title}" akan dihapus permanen.`}
                        busy={busyId === a.id}
                        onConfirm={() => {
                          setBusyId(a.id);
                          deleteAnnouncement(a.id).finally(() => setBusyId(null));
                        }}
                      />
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <LastUpdatedFooter />
    </div>
  );
}
