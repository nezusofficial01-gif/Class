import { useState } from 'react';
import { Field, inputClass, Modal } from './OwnerForms';
import { useData } from '@/context/DataContext';
import type { EditTarget } from '@/data/types';

export function CourseModal({ target, onClose }: { target: Extract<EditTarget, { kind: 'course' }>; onClose: () => void }) {
  const { courses, addCourse, updateCourse } = useData();
  const existing = target.id ? courses.find((c) => c.id === target.id) : undefined;
  const [values, setValues] = useState({
    name: existing?.name ?? '',
    lecturer: existing?.lecturer ?? '',
    schedule: existing?.schedule ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const errs: Record<string, string | undefined> = {};
    if (!values.name.trim()) errs.name = 'Nama mata kuliah wajib diisi.';
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setBusy(true);
    try {
      const order = existing?.order ?? courses.length + 1;
      const payload = { name: values.name.trim(), lecturer: values.lecturer.trim(), schedule: values.schedule.trim(), order };
      if (target.id) await updateCourse(target.id, payload);
      else await addCourse(payload);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={existing ? 'Edit mata kuliah' : 'Tambah mata kuliah'} onClose={onClose} onSubmit={submit} errors={errors} submitLabel={busy ? 'Menyimpan...' : 'Simpan'}>
      <Field label="Nama mata kuliah" error={errors.name}>
        <input className={inputClass} value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="Nama mata kuliah" />
      </Field>
      <Field label="Dosen">
        <input className={inputClass} value={values.lecturer} onChange={(e) => setValues({ ...values, lecturer: e.target.value })} placeholder="Nama dosen" />
      </Field>
      <Field label="Jadwal">
        <input className={inputClass} value={values.schedule} onChange={(e) => setValues({ ...values, schedule: e.target.value })} placeholder="Misal: Senin, 07.00 - 09.30" />
      </Field>
    </Modal>
  );
}
