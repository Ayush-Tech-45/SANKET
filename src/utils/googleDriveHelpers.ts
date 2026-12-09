export type DriveMediaKind = 'image' | 'audio' | 'video';

export const GOOGLE_DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
] as const;

export const DRIVE_UPLOAD_LIMITS: Record<DriveMediaKind, number> = {
  image: 15 * 1024 * 1024,
  audio: 20 * 1024 * 1024,
  video: 50 * 1024 * 1024,
};

export const DRIVE_ALLOWED_MIMES: Record<DriveMediaKind, string[]> = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  audio: [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/mp4',
    'audio/x-m4a',
    'audio/ogg',
    'audio/webm',
    'audio/aac',
    'audio/flac',
  ],
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
};

export interface DrivePickedDoc {
  id: string;
  name: string;
  mimeType?: string;
  sizeBytes?: number;
}

export interface DriveValidationResult {
  ok: boolean;
  resolvedMimeType: string;
  error?: string;
}

export function inferDriveMimeFromExtension(name: string, kind: DriveMediaKind): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (kind === 'image') {
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    if (ext === 'gif') return 'image/gif';
    if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
    return '';
  }
  if (kind === 'audio') {
    if (ext === 'mp3') return 'audio/mpeg';
    if (ext === 'wav') return 'audio/wav';
    if (ext === 'm4a') return 'audio/mp4';
    if (ext === 'ogg') return 'audio/ogg';
    if (ext === 'webm') return 'audio/webm';
    if (ext === 'aac') return 'audio/aac';
    if (ext === 'flac') return 'audio/flac';
    return '';
  }
  if (ext === 'mp4') return 'video/mp4';
  if (ext === 'webm') return 'video/webm';
  if (ext === 'mov') return 'video/quicktime';
  return '';
}

export function normalizeDriveMime(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const base = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'image/jpg') return 'image/jpeg';
  if (base === 'audio/mp3') return 'audio/mpeg';
  if (base === 'audio/x-wav' || base === 'audio/wave') return 'audio/wav';
  if (base === 'audio/x-m4a') return 'audio/mp4';
  return base;
}

export function validateDrivePickedDoc(
  doc: DrivePickedDoc,
  kind: DriveMediaKind,
): DriveValidationResult {
  const safeName = (doc.name || 'selected-file').trim();
  const normalizedMime = normalizeDriveMime(doc.mimeType);

  if (!doc.id || !doc.id.trim()) {
    return {
      ok: false,
      resolvedMimeType: '',
      error: `Selected Google Drive item "${safeName}" is missing a file identifier.`,
    };
  }

  if (normalizedMime.startsWith('application/vnd.google-apps.')) {
    return {
      ok: false,
      resolvedMimeType: normalizedMime,
      error: `"${safeName}" is a native Google Workspace document. Please select an exported ${kind} file instead.`,
    };
  }

  const inferred = inferDriveMimeFromExtension(safeName, kind);
  const resolvedMime =
    normalizedMime && normalizedMime !== 'application/octet-stream' ? normalizedMime : inferred;

  const allowed = DRIVE_ALLOWED_MIMES[kind];
  if (!resolvedMime || !allowed.includes(resolvedMime)) {
    const expectedLabel =
      kind === 'image'
        ? 'JPEG, PNG, WebP, or GIF image'
        : kind === 'audio'
          ? 'MP3, WAV, M4A, OGG, AAC, FLAC, or WebM audio'
          : 'MP4, WebM, or MOV video';
    return {
      ok: false,
      resolvedMimeType: resolvedMime,
      error: `Unsupported format for "${safeName}". Please select a ${expectedLabel}.`,
    };
  }

  const maxBytes = DRIVE_UPLOAD_LIMITS[kind];
  if (typeof doc.sizeBytes === 'number' && Number.isFinite(doc.sizeBytes) && doc.sizeBytes > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      resolvedMimeType: resolvedMime,
      error: `"${safeName}" exceeds the ${limitMb} MB ${kind} upload limit.`,
    };
  }

  return {
    ok: true,
    resolvedMimeType: resolvedMime,
  };
}

export interface DriveErrorClassification {
  code: 'TOKEN_EXPIRED' | 'PERMISSION_DENIED' | 'FILE_UNAVAILABLE' | 'NETWORK_ERROR';
  message: string;
  shouldClearToken: boolean;
}

export function classifyDriveApiError(status: number, fallbackDetail?: string): DriveErrorClassification {
  if (status === 401) {
    return {
      code: 'TOKEN_EXPIRED',
      message: 'Your Google Drive authorization expired or was revoked. Please sign in again.',
      shouldClearToken: true,
    };
  }
  if (status === 403) {
    return {
      code: 'PERMISSION_DENIED',
      message:
        'Permission to access this Google Drive file was denied or insufficient. Please re-authorize and pick the file again.',
      shouldClearToken: false,
    };
  }
  if (status === 404) {
    return {
      code: 'FILE_UNAVAILABLE',
      message: 'The selected Google Drive file is no longer available or was moved.',
      shouldClearToken: false,
    };
  }
  return {
    code: 'NETWORK_ERROR',
    message:
      fallbackDetail || 'Unable to download the selected file from Google Drive. Please check your network and retry.',
    shouldClearToken: false,
  };
}
