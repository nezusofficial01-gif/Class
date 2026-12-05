import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useOwner } from '@/context/OwnerContext';
import { useSearch } from '@/context/SearchContext';
import EditModeToggle from '@/components/owner/EditModeToggle';

interface TopBarProps {
  onToggleSidebar: () => void;
}

export default function TopBar({ onToggleSidebar }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();
  const { isOwner } = useOwner();
  const { query, setQuery } = useSearch();

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 md:px-6">
      <button
        onClick={onToggleSidebar}
        className="rounded-md border border-line p-2 text-ink hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label="Buka/tutup menu"
      >
        <Menu size={17} strokeWidth={1.8} />
      </button>

      <div className="relative max-w-sm flex-1">
        <Search
          size={16}
          strokeWidth={1.8}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari di halaman ini..."
          className="w-full rounded-md border border-line bg-surface-muted py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {isOwner && <EditModeToggle />}
        <button
          onClick={toggleTheme}
          className="rounded-md border border-line p-2 text-ink hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
          title={theme === 'light' ? 'Mode gelap' : 'Mode terang'}
        >
          {theme === 'light' ? <Moon size={17} strokeWidth={1.8} /> : <Sun size={17} strokeWidth={1.8} />}
        </button>
      </div>
    </header>
  );
}
