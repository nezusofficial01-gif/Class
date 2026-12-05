import { Timestamp } from 'firebase/firestore';
import type { Announcement, Course, Material, Task } from './types';

const toDate = (dateISO: string) => {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

const toISO = (ts: Timestamp | undefined) => {
  const d = ts?.toDate() ?? new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const courseToDoc = (c: Omit<Course, 'id'>) => ({
  nama: c.name,
  dosen: c.lecturer,
  jadwal: c.schedule,
  urutan: c.order,
});

export const courseFromDoc = (id: string, doc: Record<string, unknown>): Course => ({
  id,
  name: (doc.nama as string) ?? '',
  lecturer: (doc.dosen as string) ?? '',
  schedule: (doc.jadwal as string) ?? '',
  order: (doc.urutan as number) ?? 999,
});

export const taskToDoc = (t: Omit<Task, 'id' | 'createdAt'>) => ({
  judul: t.title,
  courseId: t.courseId,
  deadline: Timestamp.fromDate(toDate(t.dueDate)),
  catatan: t.notes,
  attachments: t.attachments.map((a) => ({ label: a.label, url: a.url })),
  createdAt: serverTimestampNow(),
});

export const taskFromDoc = (id: string, doc: Record<string, unknown>): Task => ({
  id,
  title: (doc.judul as string) ?? '',
  courseId: (doc.courseId as string) ?? '',
  dueDate: toISO(doc.deadline as Timestamp | undefined),
  notes: (doc.catatan as string) ?? '',
  attachments: Array.isArray(doc.attachments)
    ? (doc.attachments as unknown[])
        .filter((a): a is Record<string, unknown> => !!a && typeof a === 'object')
        .map((a) => ({ label: (a.label as string) ?? '', url: (a.url as string) ?? '' }))
        .filter((a) => a.label || a.url)
    : [],
  createdAt: (doc.createdAt as Timestamp | undefined)?.toMillis() ?? 0,
});

export const materialToDoc = (m: Omit<Material, 'id' | 'createdAt'>) => ({
  judul: m.title,
  courseId: m.courseId,
  kategori: m.category,
  driveUrl: m.driveUrl,
  createdAt: serverTimestampNow(),
});

export const materialFromDoc = (id: string, doc: Record<string, unknown>): Material => ({
  id,
  title: (doc.judul as string) ?? '',
  courseId: (doc.courseId as string) ?? '',
  category: (doc.kategori as string) ?? 'Materi',
  driveUrl: (doc.driveUrl as string) ?? '',
  createdAt: (doc.createdAt as Timestamp | undefined)?.toMillis() ?? 0,
});

export const announcementToDoc = (a: Omit<Announcement, 'id' | 'createdAt'>) => ({
  judul: a.title,
  isi: a.body,
  tanggal: Timestamp.fromDate(toDate(a.date)),
  createdAt: serverTimestampNow(),
});

export const announcementFromDoc = (id: string, doc: Record<string, unknown>): Announcement => ({
  id,
  title: (doc.judul as string) ?? '',
  body: (doc.isi as string) ?? '',
  date: toISO(doc.tanggal as Timestamp | undefined),
  createdAt: (doc.createdAt as Timestamp | undefined)?.toMillis() ?? 0,
});

function serverTimestampNow() {
  // ServerTimestampValue diekspor sebagai sentinel; pakai helper agar import tetap satu tempat.
  return Timestamp.now();
}
