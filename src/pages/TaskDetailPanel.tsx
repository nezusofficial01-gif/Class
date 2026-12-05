import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { CalendarDays, ClipboardList, ExternalLink, FileText, Info, X } from 'lucide-react';
import { useData } from '@/context/DataContext';
import { useOwner } from '@/context/OwnerContext';
import { daysUntil, formatDateID } from '@/lib/dateUtils';
import { displayDomain, drivePreviewUrl, isSafeAttachmentUrl } from '@/lib/attachments';
import { StatusBadge } from '@/pages/TasksPage';
import { EmptyState } from '@/components/ui';

/** Panel detail tugas: drawer kanan (desktop), bottom sheet (HP). */
export default function TaskDetailPanel() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { tasks, courseName } = useData();
  const { isOwner, editMode } = useOwner();
  const [iframeFailed, setIframeFailed] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Fokus kembali ke baris asal saat panel ditutup.
  const returnFocus = () => {
    const el = document.querySelector<HTMLElement>(`[data-task-row="${id}"]`);
    el?.focus();
  };

  const close = () => {
    // Kembali ke halaman asal (tugas/home/kalender) tanpa menghapus query lain.
    const backTo = location.pathname.replace(/\/tugas\/[^/]+$/, '') || '/';
    returnFocus();
    navigate(backTo, { replace: true });
  };

  useEffect(() => {
    setIframeFailed(false);
    if (id) closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const task = id ? tasks.find((t) => t.id === id) : undefined;

  if (!id) return null;

  const exists = !!task;
  const previewUrl = task ? drivePreviewUrl(task.attachments[0]?.url ?? '') : null;
  const canUseAttachments = task?.attachments.filter((a) => isSafeAttachmentUrl(a.url)) ?? [];
  const activeAttachments = task
    ? canUseAttachments.length > 0
      ? canUseAttachments
      : task.attachments.filter((a) => a.url.trim())
    : [];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Detail tugas">
      <div className="absolute inset-0 bg-slate-900/40" onClick={close} />
      <div
        ref={panelRef}
        className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-card border-t border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[420px] sm:max-h-none sm:rounded-none sm:rounded-l-card sm:border-l sm:border-t-0"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-base font-bold leading-snug dark:text-slate-100">
            {exists ? task!.title : 'Tugas tidak ditemukan'}
          </h2>
          <button
            ref={closeBtnRef}
            onClick={close}
            className="shrink-0 rounded-md border border-line p-1.5 text-ink-soft hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Tutup detail"
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {!exists ? (
          <EmptyState
            icon={ClipboardList}
            title="Tugas tidak ditemukan"
            description="Tugas ini mungkin sudah dihapus atau tautannya tidak valid."
          />
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-ink dark:text-slate-200">
                <ClipboardList size={16} strokeWidth={1.8} className="shrink-0 text-primary-700 dark:text-teal-300" />
                <span>
                  {task!.courseId && courseName(task!.courseId) !== 'Mata kuliah tidak dikenal'
                    ? courseName(task!.courseId)
                    : 'Tanpa mata kuliah'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-ink dark:text-slate-200">
                <CalendarDays size={16} strokeWidth={1.8} className="shrink-0 text-primary-700 dark:text-teal-300" />
                <span>{formatDateID(task!.dueDate, true)}</span>
                <StatusBadge dateISO={task!.dueDate} />
              </div>
              {daysUntil(task!.dueDate) < 0 && (
                <p className="text-[13px] text-ink-soft dark:text-slate-400">
                  Tugas ini sudah lewat jatuh tempo.
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-1.5 text-[13px] font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                Catatan
              </h3>
              {task!.notes.trim() ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink dark:text-slate-200">
                  {task!.notes}
                </p>
              ) : (
                <p className="text-sm italic text-ink-soft dark:text-slate-500">Tidak ada catatan.</p>
              )}
            </div>

            <div>
              <h3 className="mb-2 text-[13px] font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                Lampiran ({activeAttachments.length})
              </h3>
              {activeAttachments.length === 0 ? (
                <p className="text-sm italic text-ink-soft dark:text-slate-500">Tidak ada lampiran.</p>
              ) : (
                <ul className="space-y-2">
                  {activeAttachments.map((a, i) => {
                    const safe = isSafeAttachmentUrl(a.url);
                    return (
                      <li key={`${a.url}-${i}`}>
                        <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <FileText size={16} strokeWidth={1.8} className="shrink-0 text-primary-700 dark:text-teal-300" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium dark:text-slate-100">{a.label || 'Lampiran'}</p>
                              <p className="truncate text-xs text-ink-soft dark:text-slate-400">
                                {safe ? displayDomain(a.url) : 'Tautan tidak valid'}
                              </p>
                            </div>
                          </div>
                          {safe && (
                            <a
                              href={a.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              Buka <ExternalLink size={12} strokeWidth={1.8} />
                            </a>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {previewUrl && !iframeFailed && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold uppercase tracking-wide text-ink-soft dark:text-slate-400">
                    Pratinjau
                  </h3>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-primary-700 hover:underline dark:text-teal-300"
                  >
                    Buka di tab baru
                  </a>
                </div>
                <iframe
                  src={previewUrl}
                  className="h-[360px] w-full rounded-card border border-line dark:border-slate-800"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  loading="lazy"
                  title="Pratinjau lampiran"
                  onError={() => setIframeFailed(true)}
                />
                <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-soft dark:text-slate-400">
                  <Info size={13} strokeWidth={1.8} className="mt-0.5 shrink-0" />
                  Bila pratinjau kosong, akses file belum publik.
                </p>
              </div>
            )}

            {previewUrl && iframeFailed && (
              <p className="rounded-card border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                Preview tidak tersedia. Pastikan akses file diatur ke "Siapa saja yang memiliki link".
              </p>
            )}

            {isOwner && editMode && (
              <p className="text-xs text-ink-soft dark:text-slate-400">
                Edit tugas lewat tombol pensil pada baris tugas di halaman Tugas.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
