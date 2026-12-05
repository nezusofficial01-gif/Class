import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, OWNER_EMAIL } from '@/lib/firebase';

export interface OwnerContextValue {
  user: User | null;
  isOwner: boolean;
  editMode: boolean;
  setEditMode: (on: boolean) => void;
  signIn: () => Promise<void>;
  signOutOwner: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const OwnerContext = createContext<OwnerContextValue | null>(null);

export function OwnerProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isOwner = !!user && !!OWNER_EMAIL && user.email === OWNER_EMAIL;

  // Kalau akun yang login bukan pemilik, keluar otomatis dan tampilkan pesan.
  useEffect(() => {
    if (authReady && user && !isOwner) {
      setAuthError('Akun ini bukan pemilik konten. Login menggunakan email pemilik.');
      signOut(auth).catch(() => {});
    }
  }, [authReady, user, isOwner]);

  const value = useMemo<OwnerContextValue>(
    () => ({
      user,
      isOwner,
      editMode: editMode && isOwner,
      setEditMode,
      signIn: async () => {
        setAuthError(null);
        try {
          await signInWithPopup(auth, googleProvider);
        } catch (e) {
          if (e instanceof Error && e.message.includes('auth/')) {
            setAuthError('Gagal masuk: ' + e.message);
          } else {
            setAuthError('Gagal masuk. Coba lagi.');
          }
        }
      },
      signOutOwner: async () => {
        setEditMode(false);
        await signOut(auth);
      },
      authError,
      clearAuthError: () => setAuthError(null),
    }),
    [user, isOwner, editMode, authError]
  );

  return <OwnerContext.Provider value={value}>{children}</OwnerContext.Provider>;
}

export function useOwner() {
  const ctx = useContext(OwnerContext);
  if (!ctx) throw new Error('useOwner harus dipakai di dalam OwnerProvider');
  return ctx;
}
