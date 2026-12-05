import type { Attachment } from '@/data/types';

/**
 * Ubah link Drive/Docs ke bentuk /preview untuk iframe.
 * Hanya domain yang diizinkan yang boleh di-iframe; selain itu null.
 */
export const drivePreviewUrl = (url: string): string | null => {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return null;
    if (u.hostname !== 'drive.google.com' && u.hostname !== 'docs.google.com') return null;

    // drive.google.com/file/d/ID/... -> drive.google.com/file/d/ID/preview
    const fileMatch = u.pathname.match(/^\/file\/d\/([^/]+)/);
    if (u.hostname === 'drive.google.com' && fileMatch) {
      return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
    }

    // docs.google.com/.../d/ID/edit (docs, sheets, slides) -> /preview
    const docsMatch = u.pathname.match(/^\/(document|spreadsheets|presentation|forms)\/d\/([^/]+)/);
    if (u.hostname === 'docs.google.com') {
      if (docsMatch) {
        return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
      }
      // docs.google.com/document/d/e/ID/pub atau bentuk lain dengan /d/e/ — biarkan /preview di akhir path.
      if (u.pathname.includes('/d/')) {
        const clean = u.pathname.replace(/\/(edit|view|usp=sharing.*)?$/, '/preview');
        return `https://docs.google.com${clean}`;
      }
      return null;
    }
    return null;
  } catch {
    return null;
  }
};

/** URL https valid; selain itu tidak boleh dipakai/ditampilkan. */
export const isSafeAttachmentUrl = (url: string) => {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
};

/** Domain untuk ditampilkan pada kartu lampiran. */
export const displayDomain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

export const attachmentsAreValid = (list: Attachment[]) =>
  list.every((a) => !a.url.trim() || /^https:\/\//.test(a.url.trim()));
