import type { LucideIcon } from 'lucide-react';
import { CalendarDays, ClipboardList, FileText, Home, Megaphone, BookOpen } from 'lucide-react';

export const NAV_ITEMS: { path: string; label: string; icon: LucideIcon }[] = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/tugas', label: 'Tugas', icon: ClipboardList },
  { path: '/kalender', label: 'Kalender', icon: CalendarDays },
  { path: '/mata-kuliah', label: 'Mata Kuliah', icon: BookOpen },
  { path: '/materi', label: 'Materi', icon: FileText },
  { path: '/pengumuman', label: 'Pengumuman', icon: Megaphone },
];
