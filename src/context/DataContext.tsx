import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  announcementFromDoc,
  announcementToDoc,
  courseFromDoc,
  courseToDoc,
  materialFromDoc,
  materialToDoc,
  taskFromDoc,
  taskToDoc,
} from '@/data/mappers';
import type { Announcement, Course, Material, Task } from '@/data/types';

interface DataContextValue {
  loading: boolean;
  error: string | null;
  courses: Course[];
  tasks: Task[];
  materials: Material[];
  announcements: Announcement[];
  courseName: (courseId: string) => string;
  addTask: (t: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  updateTask: (id: string, t: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addMaterial: (m: Omit<Material, 'id' | 'createdAt'>) => Promise<void>;
  updateMaterial: (id: string, m: Omit<Material, 'id' | 'createdAt'>) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;
  addAnnouncement: (a: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void>;
  updateAnnouncement: (id: string, a: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  addCourse: (c: Omit<Course, 'id'>) => Promise<void>;
  updateCourse: (id: string, c: Omit<Course, 'id'>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

/** Seed 7 mata kuliah semester 5 — hanya dijalankan saat koleksi courses kosong. */
const COURSE_SEED: Omit<Course, 'id'>[] = [
  { name: 'Analisis Keputusan', lecturer: 'Dr. Andi Wirawan, M.T.', schedule: 'Senin, 07.00 - 09.30', order: 1 },
  { name: 'Riset Operasional II', lecturer: 'Prof. Siti Rahmawati, Ph.D.', schedule: 'Senin, 13.00 - 15.30', order: 2 },
  { name: 'Pengendalian & Penjaminan Mutu', lecturer: 'Dr. Hendra Kusuma, M.Sc.', schedule: 'Selasa, 07.00 - 09.30', order: 3 },
  { name: 'Ekonomika & Ekonomi Teknik', lecturer: 'Dr. Maya Lestari, M.M.', schedule: 'Rabu, 09.30 - 12.00', order: 4 },
  { name: 'Kesehatan & Keselamatan Kerja', lecturer: 'Ir. Budi Santoso, M.T.', schedule: 'Kamis, 07.00 - 09.30', order: 5 },
  { name: 'Sistem Produksi Lanjutan', lecturer: 'Dr. Rina Marlina, M.T.', schedule: 'Kamis, 13.00 - 15.30', order: 6 },
  { name: 'Peminatan SCM 1', lecturer: 'Dr. Yusuf Hidayat, M.Sc.', schedule: 'Jumat, 07.00 - 09.30', order: 7 },
];

async function seedCoursesIfEmpty() {
  const q = query(collection(db, 'courses'));
  let hasAny = false;
  const unsubscribe = onSnapshot(
    q,
    async (snap) => {
      if (hasAny) return;
      hasAny = true;
      if (snap.empty) {
        for (const c of COURSE_SEED) {
          await addDoc(collection(db, 'courses'), courseToDoc(c));
        }
      }
    },
    () => {}
  );
  return unsubscribe;
}

function useCollection<T>(
  collectionName: string,
  fromDoc: (id: string, doc: Record<string, unknown>) => T,
  orderField: string
) {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, collectionName), orderBy(orderField, 'asc'));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setItems(snap.docs.map((d) => fromDoc(d.id, d.data() as Record<string, unknown>)));
        setLoaded(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoaded(true);
      }
    );
    return unsubscribe;
    // fromDoc stabil per modul; abaikan dari dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, orderField]);

  return { items, loaded, error };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const coursesState = useCollection<Course>('courses', courseFromDoc, 'urutan');
  const tasksState = useCollection<Task>('tasks', taskFromDoc, 'deadline');
  const materialsState = useCollection<Material>('resources', materialFromDoc, 'judul');
  const announcementsState = useCollection<Announcement>('announcements', announcementFromDoc, 'tanggal');

  const loading =
    !coursesState.loaded || !tasksState.loaded || !materialsState.loaded || !announcementsState.loaded;
  const error =
    coursesState.error ?? tasksState.error ?? materialsState.error ?? announcementsState.error;

  useEffect(() => {
    let cancel = false;
    seedCoursesIfEmpty().then((unsub) => {
      if (cancel) unsub();
    });
    return () => {
      cancel = true;
    };
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      loading,
      error,
      courses: [...coursesState.items].sort((a, b) => a.order - b.order),
      tasks: [...tasksState.items].sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
      materials: materialsState.items,
      announcements: [...announcementsState.items].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
      ),
      courseName: (courseId: string) =>
        coursesState.items.find((c) => c.id === courseId)?.name ?? 'Mata kuliah tidak dikenal',
      addTask: async (t) => {
        await addDoc(collection(db, 'tasks'), taskToDoc(t));
      },
      updateTask: async (id, t) => {
        await updateDoc(doc(db, 'tasks', id), taskToDoc(t));
      },
      deleteTask: async (id) => {
        await deleteDoc(doc(db, 'tasks', id));
      },
      addMaterial: async (m) => {
        await addDoc(collection(db, 'resources'), materialToDoc(m));
      },
      updateMaterial: async (id, m) => {
        await updateDoc(doc(db, 'resources', id), materialToDoc(m));
      },
      deleteMaterial: async (id) => {
        await deleteDoc(doc(db, 'resources', id));
      },
      addAnnouncement: async (a) => {
        await addDoc(collection(db, 'announcements'), announcementToDoc(a));
      },
      updateAnnouncement: async (id, a) => {
        await updateDoc(doc(db, 'announcements', id), announcementToDoc(a));
      },
      deleteAnnouncement: async (id) => {
        await deleteDoc(doc(db, 'announcements', id));
      },
      addCourse: async (c) => {
        await addDoc(collection(db, 'courses'), courseToDoc(c));
      },
      updateCourse: async (id, c) => {
        await updateDoc(doc(db, 'courses', id), courseToDoc(c));
      },
      deleteCourse: async (id) => {
        await deleteDoc(doc(db, 'courses', id));
      },
    }),
    [loading, error, coursesState.items, tasksState.items, materialsState.items, announcementsState.items]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData harus dipakai di dalam DataProvider');
  return ctx;
}
