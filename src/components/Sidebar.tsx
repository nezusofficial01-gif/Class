import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navItems';
import { useData } from '@/context/DataContext';
import { useOwner } from '@/context/OwnerContext';
import { daysUntil } from '@/lib/dateUtils';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { tasks } = useData();
  const { isOwner, user, signIn, signOutOwner, authError, clearAuthError } = useOwner();
  const activeCount = tasks.filter((t) => daysUntil(t.dueDate) >= 0).length;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-slate-900/40 md:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[238px] flex-col border-r border-line bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 pt-5 pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-700 text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </div>
          <span className="text-[15px] font-bold">Class Info</span>
          <button
            onClick={onClose}
            className="ml-auto rounded p-1 text-ink-soft hover:bg-surface-muted md:hidden"
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pb-4">
          <NavLink
            to="/tugas"
            onClick={onClose}
            className="block rounded-md bg-primary-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-800"
          >
            Lihat tugas
          </NavLink>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 ${
                  isActive
                    ? 'bg-primary-700 font-semibold text-white'
                    : 'font-medium text-ink hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{label}</span>
                  {path === '/tugas' && activeCount > 0 && (
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-surface-muted text-ink-soft group-hover:bg-white dark:bg-slate-800'
                      }`}
                    >
                      {activeCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {authError && (
          <div className="mx-3 mb-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            {authError}
            <button onClick={clearAuthError} className="ml-2 font-semibold underline">
              Tutup
            </button>
          </div>
        )}

        <div className="border-t border-line px-4 py-3 dark:border-slate-800">
          <p className="text-xs text-ink-soft dark:text-slate-400">Semester 5 · Akses terbuka</p>
          {isOwner ? (
            <div className="mt-2">
              <p className="truncate text-xs font-medium text-primary-700 dark:text-teal-300">
                Pemilik: {user?.displayName || user?.email}
              </p>
              <button
                onClick={() => signOutOwner()}
                className="mt-1 text-xs text-ink-soft underline hover:text-ink dark:text-slate-400 dark:hover:text-slate-200"
              >
                Keluar
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                clearAuthError();
                signIn();
              }}
              className="mt-1.5 text-xs text-ink-soft underline transition-colors hover:text-ink dark:text-slate-500 dark:hover:text-slate-300"
            >
              Masuk pemilik
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
