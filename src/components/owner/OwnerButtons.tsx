import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEditModal } from './EditModalContext';
import type { EditTarget } from '@/data/types';

export function AddButton({ kind, label }: { kind: EditTarget['kind']; label: string }) {
  const { openEdit } = useEditModal();
  return (
    <button
      onClick={() => openEdit({ kind, id: null })}
      className="inline-flex items-center gap-1.5 rounded-md bg-primary-700 px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-800"
    >
      <Plus size={15} strokeWidth={2} />
      {label}
    </button>
  );
}

export function EditButton({ kind, id, label = 'Edit' }: { kind: EditTarget['kind']; id: string; label?: string }) {
  const { openEdit } = useEditModal();
  return (
    <button
      onClick={() => openEdit({ kind, id })}
      title={label}
      aria-label={label}
      className="rounded p-1.5 text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
    >
      <Pencil size={15} strokeWidth={1.8} />
    </button>
  );
}

export function DeleteButton({
  kind,
  id,
  title,
  message,
  onConfirm,
  busy,
}: {
  kind?: EditTarget['kind'];
  id: string;
  title: string;
  message: string;
  onConfirm: () => void;
  busy?: boolean;
}) {
  void kind;
  void id;
  return (
    <ConfirmWrapper title={title} message={message} onConfirm={onConfirm} busy={busy} />
  );
}

import { useState } from 'react';
import { ConfirmDialog } from './OwnerForms';

function ConfirmWrapper({
  title,
  message,
  onConfirm,
  busy,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  busy?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <button
        onClick={() => setConfirming(true)}
        title="Hapus"
        aria-label="Hapus"
        className="rounded p-1.5 text-ink-soft transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
      >
        <Trash2 size={15} strokeWidth={1.8} />
      </button>
      <ConfirmDialog
        open={confirming}
        title={title}
        message={message}
        busy={busy}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          onConfirm();
          setConfirming(false);
        }}
      />
    </>
  );
}
