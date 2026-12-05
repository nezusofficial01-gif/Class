import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

const SearchContext = createContext<{ query: string; setQuery: (q: string) => void } | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('');
  const value = useMemo(() => ({ query, setQuery }), [query]);
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch harus dipakai di dalam SearchProvider');
  return ctx;
}

/** Pencarian sederhana tanpa memperhatikan huruf besar/kecil. */
export const matchesQuery = (query: string, ...fields: (string | undefined)[]) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => (f ?? '').toLowerCase().includes(q));
};
