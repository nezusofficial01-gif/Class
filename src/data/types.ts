export interface Course {
  id: string;
  name: string;
  lecturer: string;
  schedule: string;
  order: number;
}

export interface Attachment {
  label: string;
  url: string;
}

export interface Task {
  id: string;
  title: string;
  courseId: string;
  dueDate: string; // YYYY-MM-DD (lokal)
  notes: string;
  attachments: Attachment[]; // boleh kosong; tugas lama tanpa field ini tetap tampil normal
  createdAt: number; // epoch ms
}

export interface Material {
  id: string;
  title: string;
  courseId: string;
  category: string;
  driveUrl: string;
  createdAt: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
}

/** Entri yang sedang diedit lewat modal (id null = tambah baru). */
export type EditTarget =
  | { kind: 'task'; id: string | null }
  | { kind: 'material'; id: string | null }
  | { kind: 'announcement'; id: string | null }
  | { kind: 'course'; id: string | null };
