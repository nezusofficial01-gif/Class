import { PencilLine, PencilOff } from 'lucide-react';
import { useOwner } from '@/context/OwnerContext';

export default function EditModeToggle() {
  const { editMode, setEditMode } = useOwner();

  return (
    <button
      onClick={() => setEditMode(!editMode)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
        editMode
          ? 'border-primary-100 bg-primary-50 text-primary-700 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300'
          : 'border-line bg-white text-ink-soft hover:bg-surface-muted dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
      }`}
      title={editMode ? 'Matikan mode edit' : 'Aktifkan mode edit'}
    >
      {editMode ? <PencilOff size={15} strokeWidth={1.8} /> : <PencilLine size={15} strokeWidth={1.8} />}
      <span className="hidden sm:inline">{editMode ? 'Mode edit aktif' : 'Mode edit'}</span>
    </button>
  );
}
