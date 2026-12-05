import { useState } from 'react';
import { Field, inputClass, CourseSelect, Modal, validateCommon, type BaseFormValues } from './OwnerForms';
import { useData } from '@/context/DataContext';
import type { EditTarget } from '@/data/types';

export function MaterialModal({ target, onClose }: { target: Extract<EditTarget, { kind: 'material' }>; onClose: () => void }) {
  const { materials, addMaterial, updateMaterial } = useData();
  const existing = target.id ? materials.find((m) => m.id === target.id) : undefined;
  const [values, setValues] = useState<BaseFormValues>({
    title: existing?.title ?? '',
    courseId: existing?.courseId ?? '',
    date: '',
    notes: '',
    extra: { driveUrl: existing?.driveUrl ?? '', category: existing?.category ?? '' },
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const errs = validateCommon(values, 'material');
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: values.title.trim(),
        courseId: values.courseId,
        category: values.extra.category.trim() || 'Materi',
        driveUrl: values.extra.driveUrl.trim(),
      };
      if (target.id) await updateMaterial(target.id, payload);
      else await addMaterial(payload);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={existing ? 'Edit materi' : 'Tambah materi'} onClose={onClose} onSubmit={submit} errors={errors} submitLabel={busy ? 'Menyimpan...' : 'Simpan'}>
      <Field label="Judul" error={errors.title}>
        <input className={inputClass} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} placeholder="Judul materi" />
      </Field>
      <Field label="Mata kuliah">
        <CourseSelect value={values.courseId} onChange={(v) => setValues({ ...values, courseId: v })} />
      </Field>
      <Field label="Kategori">
        <input className={inputClass} value={values.extra.category} onChange={(e) => setValues({ ...values, extra: { ...values.extra, category: e.target.value } })} placeholder="Misal: Slide, Modul, Latihan" />
      </Field>
      <Field label="Link Google Drive" error={errors.driveUrl}>
        <input className={inputClass} value={values.extra.driveUrl} onChange={(e) => setValues({ ...values, extra: { ...values.extra, driveUrl: e.target.value } })} placeholder="https://drive.google.com/..." />
      </Field>
    </Modal>
  );
}
