import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useData } from '@/context/DataContext';

export interface FormErrors {
  [key: string]: string | undefined;
}

export interface BaseFormValues {
  title: string;
  courseId: string;
  date: string; // YYYY-MM-DD
  notes: string;
  extra: Record<string, string>;
}

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel?: string;
  errors?: FormErrors;
  children: ReactNode;
}

export function Modal({ open, title, onClose, onSubmit, submitLabel = 'Simpan', errors = {}, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const firstError = Object.values(errors)[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-card border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold dark:text-slate-100">{title}</h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-ink-soft hover:bg-surface-muted dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>
        {firstError && (
          <p className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {firstError}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="space-y-3"
        >
          {children}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-md bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-medium text-ink dark:text-slate-300">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600 dark:text-red-400">{error}</span>}
    </label>
  );
}

export const inputClass =
  'w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

export function ConfirmDialog({
  open,
  title,
  message,
  onCancel,
  onConfirm,
  busy,
}: {
  open: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
  busy?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-sm rounded-card border border-line bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold dark:text-slate-100">{title}</h2>
        <p className="mt-2 text-sm text-ink-soft dark:text-slate-400">{message}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Validasi bersama untuk form tugas/materi/pengumuman. */
export function validateCommon(values: BaseFormValues, kind: 'task' | 'material' | 'announcement'): FormErrors {
  const errors: FormErrors = {};
  if (!values.title.trim()) errors.title = 'Judul wajib diisi.';
  if (kind === 'task' && !values.date) errors.date = 'Deadline wajib diisi.';
  if (kind === 'material') {
    const url = values.extra.driveUrl ?? '';
    if (!/^https:\/\//.test(url.trim())) errors.driveUrl = 'URL materi harus diawali https://';
  }
  return errors;
}

export function useCourseOptions() {
  const { courses } = useData();
  return courses;
}

export function CourseSelect({
  value,
  onChange,
  allowNone = false,
}: {
  value: string;
  onChange: (v: string) => void;
  allowNone?: boolean;
}) {
  const courses = useCourseOptions();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      {allowNone && <option value="">Pilih mata kuliah</option>}
      {courses.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
