import { useState } from 'react';
import { Field, inputClass, CourseSelect, Modal } from './OwnerForms';
import { useData } from '@/context/DataContext';
import { attachmentsAreValid } from '@/lib/attachments';
import type { Attachment, EditTarget } from '@/data/types';
import { Plus, Trash2 } from 'lucide-react';

export function TaskModal({ target, onClose }: { target: Extract<EditTarget, { kind: 'task' }>; onClose: () => void }) {
  const { tasks, addTask, updateTask } = useData();
  const existing = target.id ? tasks.find((t) => t.id === target.id) : undefined;
  const [values, setValues] = useState({
    title: existing?.title ?? '',
    courseId: existing?.courseId ?? '',
    date: existing?.dueDate ?? '',
    notes: existing?.notes ?? '',
  });
  const [attachments, setAttachments] = useState<Attachment[]>(
    existing?.attachments?.length ? existing.attachments.map((a) => ({ ...a })) : []
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  const setAttachment = (i: number, patch: Partial<Attachment>) =>
    setAttachments((list) => list.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));

  const removeAttachment = (i: number) => setAttachments((list) => list.filter((_, idx) => idx !== i));

  const addAttachment = () => setAttachments((list) => [...list, { label: '', url: '' }]);

  const submit = async () => {
    const errs: Record<string, string | undefined> = {};
    if (!values.title.trim()) errs.title = 'Judul wajib diisi.';
    if (!values.date) errs.date = 'Deadline wajib diisi.';
    if (!values.courseId) errs.courseId = 'Mata kuliah wajib dipilih.';
    if (!attachmentsAreValid(attachments)) errs.attachments = 'Semua link lampiran harus diawali https://';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: values.title.trim(),
        courseId: values.courseId,
        dueDate: values.date,
        notes: values.notes.trim(),
        attachments: attachments
          .filter((a) => a.label.trim() || a.url.trim())
          .map((a) => ({ label: a.label.trim(), url: a.url.trim() })),
      };
      if (target.id) await updateTask(target.id, payload);
      else await addTask(payload);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={existing ? 'Edit tugas' : 'Tambah tugas'} onClose={onClose} onSubmit={submit} errors={errors} submitLabel={busy ? 'Menyimpan...' : 'Simpan'}>
      <Field label="Judul" error={errors.title}>
        <input className={inputClass} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} placeholder="Judul tugas" />
      </Field>
      <Field label="Mata kuliah" error={errors.courseId}>
        <CourseSelect value={values.courseId} onChange={(v) => setValues({ ...values, courseId: v })} allowNone />
      </Field>
      <Field label="Deadline" error={errors.date}>
        <input type="date" className={inputClass} value={values.date} onChange={(e) => setValues({ ...values, date: e.target.value })} />
      </Field>
      <Field label="Catatan">
        <textarea className={inputClass} rows={3} value={values.notes} onChange={(e) => setValues({ ...values, notes: e.target.value })} placeholder="Catatan (opsional)" />
      </Field>

      <fieldset className="rounded-md border border-line p-3 dark:border-slate-700">
        <legend className="px-1 text-[13px] font-medium text-ink dark:text-slate-300">Lampiran</legend>
        {errors.attachments && (
          <p className="mb-2 text-xs text-red-600 dark:text-red-400">{errors.attachments}</p>
        )}
        {attachments.length === 0 && (
          <p className="mb-2 text-[13px] text-ink-soft dark:text-slate-400">Belum ada lampiran.</p>
        )}
        <div className="space-y-2">
          {attachments.map((a, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row">
              <input
                className={inputClass}
                value={a.label}
                onChange={(e) => setAttachment(i, { label: e.target.value })}
                placeholder="Nama lampiran"
              />
              <input
                className={inputClass}
                value={a.url}
                onChange={(e) => setAttachment(i, { url: e.target.value })}
                placeholder="https://drive.google.com/..."
              />
              <button
                type="button"
                onClick={() => removeAttachment(i)}
                className="shrink-0 self-start rounded p-1.5 text-ink-soft hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                aria-label={`Hapus lampiran ${i + 1}`}
              >
                <Trash2 size={15} strokeWidth={1.8} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addAttachment}
          className="mt-2 inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-[13px] font-medium text-ink hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus size={14} strokeWidth={2} /> Tambah baris
        </button>
      </fieldset>
    </Modal>
  );
}
