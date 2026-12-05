import { useState } from 'react';
import { Field, inputClass, Modal, validateCommon, type BaseFormValues } from './OwnerForms';
import { useData } from '@/context/DataContext';
import type { EditTarget } from '@/data/types';

export function AnnouncementModal({ target, onClose }: { target: Extract<EditTarget, { kind: 'announcement' }>; onClose: () => void }) {
  const { announcements, addAnnouncement, updateAnnouncement } = useData();
  const existing = target.id ? announcements.find((a) => a.id === target.id) : undefined;
  const [values, setValues] = useState<BaseFormValues>({
    title: existing?.title ?? '',
    courseId: '',
    date: existing?.date ?? new Date().toISOString().slice(0, 10),
    notes: existing?.body ?? '',
    extra: {},
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const errs = validateCommon(values, 'announcement');
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setBusy(true);
    try {
      const payload = { title: values.title.trim(), body: values.notes.trim(), date: values.date };
      if (target.id) await updateAnnouncement(target.id, payload);
      else await addAnnouncement(payload);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={existing ? 'Edit pengumuman' : 'Tambah pengumuman'} onClose={onClose} onSubmit={submit} errors={errors} submitLabel={busy ? 'Menyimpan...' : 'Simpan'}>
      <Field label="Judul" error={errors.title}>
        <input className={inputClass} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} placeholder="Judul pengumuman" />
      </Field>
      <Field label="Isi">
        <textarea className={inputClass} rows={3} value={values.notes} onChange={(e) => setValues({ ...values, notes: e.target.value })} placeholder="Isi pengumuman" />
      </Field>
      <Field label="Tanggal">
        <input type="date" className={inputClass} value={values.date} onChange={(e) => setValues({ ...values, date: e.target.value })} />
      </Field>
    </Modal>
  );
}
