import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Task } from '@/data/types';
import { useData } from '@/context/DataContext';
import { useOwner } from '@/context/OwnerContext';
import { daysUntil } from '@/lib/dateUtils';
import { DeleteButton, EditButton } from '@/components/owner/OwnerButtons';
import { StatusBadge } from '@/pages/TasksPage';

interface TaskRowProps {
  task: Task;
  dimmed?: boolean;
}

/** Baris tugas yang bisa diklik / dibuka dengan keyboard untuk menampilkan detail (/tugas/:id). */
export function ClickableTaskRow({ task, dimmed = false }: TaskRowProps) {
  const navigate = useNavigate();
  const { courseName } = useData();
  const { isOwner, editMode } = useOwner();
  const [busy, setBusy] = useState(false);

  const open = () => navigate(`/tugas/${task.id}`);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  };

  return (
    <div
      data-task-row={task.id}
      role="button"
      tabIndex={0}
      aria-label={`Buka detail tugas: ${task.title}`}
      onClick={open}
      onKeyDown={onKeyDown}
      className={`flex cursor-pointer flex-col gap-2 rounded-card border px-4 py-3.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 sm:flex-row sm:items-center sm:justify-between ${
        dimmed
          ? 'border-line/70 bg-surface-muted/60 opacity-70 dark:border-slate-800 dark:bg-slate-900/60'
          : 'border-line bg-white hover:border-primary-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      <div className="min-w-0">
        <p className={`truncate text-sm dark:text-slate-100 ${dimmed ? 'font-medium' : 'font-semibold'}`}>
          {task.title}
        </p>
        <p className="mt-0.5 text-[13px] text-ink-soft dark:text-slate-400">
          {task.courseId && courseName(task.courseId) !== 'Mata kuliah tidak dikenal'
            ? courseName(task.courseId)
            : 'Tanpa mata kuliah'}{' '}
          · Jatuh tempo {task.dueDate}
        </p>
        {task.notes && (
          <p className="mt-1 line-clamp-2 text-[13px] text-ink-soft dark:text-slate-500">{task.notes}</p>
        )}
        {task.courseId === '' && isOwner && editMode && (
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
            Tugas ini perlu diedit: mata kuliah belum dipilih.
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <StatusBadge dateISO={task.dueDate} />
        {isOwner && editMode && (
          <>
            <EditButton kind="task" id={task.id} />
            <DeleteButton
              id={task.id}
              title="Hapus tugas?"
              message={`Tugas "${task.title}" akan dihapus permanen.`}
              busy={busy}
              onConfirm={() => {
                setBusy(true);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export const isOverdue = (t: Task) => daysUntil(t.dueDate) < 0;
