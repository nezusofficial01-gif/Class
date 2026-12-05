import { useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { DataProvider, useData } from '@/context/DataContext';
import { OwnerProvider } from '@/context/OwnerContext';
import { EditModalProvider } from '@/components/owner/EditModalContext';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import { SearchProvider } from '@/context/SearchContext';
import HomePage from '@/pages/HomePage';
import TasksPage from '@/pages/TasksPage';
import CalendarPage from '@/pages/CalendarPage';
import CoursesPage from '@/pages/CoursesPage';
import MaterialsPage from '@/pages/MaterialsPage';
import AnnouncementsPage from '@/pages/AnnouncementsPage';
import { AlertTriangle, Loader2 } from 'lucide-react';
import TaskDetailPanel from '@/pages/TaskDetailPanel';

function FullPageState({ error }: { error: string | null }) {
  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <AlertTriangle size={28} strokeWidth={1.5} className="text-amber-600" />
        <p className="text-sm font-semibold dark:text-slate-200">Gagal memuat data</p>
        <p className="max-w-sm text-sm text-ink-soft dark:text-slate-400">
          Periksa koneksi internet Anda, lalu muat ulang halaman. Detail: {error}
        </p>
      </div>
    );
  }
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 size={26} className="animate-spin text-primary-700 dark:text-teal-300" />
    </div>
  );
}

function Shell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { loading, error } = useData();
  const location = useLocation();
  const detailId = location.pathname.match(/^\/tugas\/([^/]+)$/)?.[1];

  return (
    <div className="min-h-screen">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="md:pl-[238px]">
        <TopBar onToggleSidebar={() => setSidebarOpen((o) => !o)} />
        <main className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8">
          {loading || error ? (
            <FullPageState error={error} />
          ) : (
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tugas" element={<TasksPage />} />
              <Route path="/tugas/:id" element={<TasksPage />} />
              <Route path="/kalender" element={<CalendarPage />} />
              <Route path="/mata-kuliah" element={<CoursesPage />} />
              <Route path="/materi" element={<MaterialsPage />} />
              <Route path="/pengumuman" element={<AnnouncementsPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          )}
        </main>
      </div>
      {detailId && <TaskDetailPanel />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SearchProvider>
        <OwnerProvider>
          <DataProvider>
            <EditModalProvider>
              <BrowserRouter>
                <Shell />
              </BrowserRouter>
            </EditModalProvider>
          </DataProvider>
        </OwnerProvider>
      </SearchProvider>
    </ThemeProvider>
  );
}
