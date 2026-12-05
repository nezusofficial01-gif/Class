import { createContext, useContext, useState, type ReactNode } from 'react';
import type { EditTarget } from '@/data/types';
import { TaskModal } from './TaskModal';
import { MaterialModal } from './MaterialModal';
import { AnnouncementModal } from './AnnouncementModal';
import { CourseModal } from './CourseModal';

interface EditModalContextValue {
  openEdit: (target: EditTarget) => void;
}

const EditModalContext = createContext<EditModalContextValue | null>(null);

export function EditModalProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<EditTarget | null>(null);

  const value = { openEdit: (t: EditTarget) => setTarget(t) };

  const close = () => setTarget(null);

  return (
    <EditModalContext.Provider value={value}>
      {children}
      {target?.kind === 'task' && <TaskModal target={target} onClose={close} />}
      {target?.kind === 'material' && <MaterialModal target={target} onClose={close} />}
      {target?.kind === 'announcement' && <AnnouncementModal target={target} onClose={close} />}
      {target?.kind === 'course' && <CourseModal target={target} onClose={close} />}
    </EditModalContext.Provider>
  );
}

export function useEditModal() {
  const ctx = useContext(EditModalContext);
  if (!ctx) throw new Error('useEditModal harus dipakai di dalam EditModalProvider');
  return ctx;
}
