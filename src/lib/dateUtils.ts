export const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Selisih hari dari hari ini: negatif = lewat, 0 = hari ini. */
export const daysUntil = (dateISO: string) => {
  const [y, m, d] = dateISO.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const [ty, tm, td] = todayISO().split('-').map(Number);
  const base = new Date(ty, tm - 1, td);
  return Math.round((target.getTime() - base.getTime()) / 86400000);
};

export type DueLabel = { text: string; tone: 'danger' | 'urgent' | 'warning' | 'success' | 'muted' };

export const dueLabel = (dateISO: string): DueLabel => {
  const diff = daysUntil(dateISO);
  if (diff < 0) return { text: `Lewat ${Math.abs(diff)} hari`, tone: 'muted' };
  if (diff === 0) return { text: 'Hari ini', tone: 'danger' };
  if (diff <= 3) return { text: `${diff} hari lagi`, tone: 'urgent' };
  if (diff <= 7) return { text: `${diff} hari lagi`, tone: 'warning' };
  return { text: `${diff} hari lagi`, tone: 'success' };
};

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/** 2025-01-09 -> "9 Januari 2025" */
export const formatDateID = (dateISO: string, withDay = false) => {
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const core = `${d} ${MONTHS_ID[m - 1]} ${y}`;
  return withDay ? `${DAYS_ID[date.getDay()]}, ${core}` : core;
};

/** "Selamat pagi/siang/sore/malam" sesuai jam sistem. */
export const greeting = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 19) return 'Selamat sore';
  return 'Selamat malam';
};
