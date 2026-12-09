export const MAX_TEXT_LENGTH = 8000;
export const MAX_NOTES_LENGTH = 2000;
export const MAX_LOCATION_LENGTH = 300;
export const MAX_CATEGORY_LENGTH = 120;
export const MAX_LANGUAGE_CODE_LENGTH = 24;
export const MAX_LANGUAGE_NAME_LENGTH = 80;
export const MAX_FILENAME_LENGTH = 180;

export const MAX_IMAGES = 3;
export const MAX_IMAGE_DECODED_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_AUDIO_DECODED_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_VIDEO_DECODED_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_VIDEO_FRAMES = 6;
export const MAX_VIDEO_FRAME_DECODED_BYTES = 1 * 1024 * 1024; // 1 MB per frame

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
  'audio/aac',
  'audio/flac',
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export interface ValidatedImageInput {
  name: string;
  mimeType: string;
  base64Data: string;
}

export interface ValidatedAudioInput {
  name: string;
  mimeType: string;
  base64Data?: string;
  durationSec: number;
  sampleTranscriptHint?: string;
}

export interface ValidatedVideoFrame {
  timestampSec: number;
  mimeType: string;
  base64Data: string;
}

export interface ValidatedVideoInput {
  name: string;
  mimeType: string;
  durationSec: number;
  base64Data?: string;
  sampledFrames: ValidatedVideoFrame[];
}

export interface ValidatedAnalyzePayload {
  text: string;
  additionalNotes: string;
  location: string;
  category: string;
  categoryManuallySelected: boolean;
  preferredLanguage: string;
  preferredLanguageName: string;
  detectedLanguage: string;
  images: ValidatedImageInput[];
  audio: ValidatedAudioInput | null;
  video: ValidatedVideoInput | null;
  mediaLimitations: string[];
}

export type ValidationOutcome =
  | { ok: true; data: ValidatedAnalyzePayload }
  | { ok: false; status: number; error: string };

export function normalizeMimeType(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const base = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'audio/mp3') return 'audio/mpeg';
  if (base === 'audio/x-wav' || base === 'audio/wave') return 'audio/wav';
  if (base === 'audio/x-m4a') return 'audio/mp4';
  if (base === 'image/jpg') return 'image/jpeg';
  return base;
}

export function sanitizeUntrustedText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  // Remove ASCII control characters except CR, LF, and TAB
  let cleaned = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      cleaned += input[i];
    }
  }
  // Neutralize closing XML-like tags used to frame untrusted sections in prompts
  cleaned = cleaned.replace(/<\s*\/\s*untrusted_incident_report\s*>/gi, '[/untrusted_incident_report]');
  return cleaned.trim().slice(0, maxLen);
}

export function isValidBase64(raw: string): boolean {
  const compact = raw.replace(/\s+/g, '');
  if (!compact || compact.length % 4 === 1) return false;
  return /^[A-Za-z0-9+/]*={0,2}$/.test(compact);
}

export function estimateBase64DecodedBytes(raw: string): number {
  const compact = raw.replace(/\s+/g, '');
  if (!compact) return 0;
  let padding = 0;
  if (compact.endsWith('==')) padding = 2;
  else if (compact.endsWith('=')) padding = 1;
  return Math.max(0, Math.floor((compact.length * 3) / 4) - padding);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateAnalyzePayload(rawBody: unknown): ValidationOutcome {
  if (!isPlainRecord(rawBody)) {
    return {
      ok: false,
      status: 400,
      error: 'Malformed request body. Expected a JSON object.',
    };
  }

  if (rawBody.text !== undefined && typeof rawBody.text !== 'string') {
    return { ok: false, status: 400, error: 'Field "text" must be a string.' };
  }
  if (rawBody.additionalNotes !== undefined && typeof rawBody.additionalNotes !== 'string') {
    return { ok: false, status: 400, error: 'Field "additionalNotes" must be a string.' };
  }
  if (rawBody.location !== undefined && typeof rawBody.location !== 'string') {
    return { ok: false, status: 400, error: 'Field "location" must be a string.' };
  }
  if (rawBody.category !== undefined && typeof rawBody.category !== 'string') {
    return { ok: false, status: 400, error: 'Field "category" must be a string.' };
  }

  const rawText = typeof rawBody.text === 'string' ? rawBody.text.trim() : '';
  if (rawText.length > MAX_TEXT_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Incident description exceeds the ${MAX_TEXT_LENGTH}-character limit.`,
    };
  }

  const rawNotes = typeof rawBody.additionalNotes === 'string' ? rawBody.additionalNotes.trim() : '';
  if (rawNotes.length > MAX_NOTES_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Additional notes exceed the ${MAX_NOTES_LENGTH}-character limit.`,
    };
  }

  const text = sanitizeUntrustedText(rawText, MAX_TEXT_LENGTH);
  const additionalNotes = sanitizeUntrustedText(rawNotes, MAX_NOTES_LENGTH);
  const location =
    sanitizeUntrustedText(rawBody.location, MAX_LOCATION_LENGTH) || 'Unspecified location';
  const category = sanitizeUntrustedText(rawBody.category, MAX_CATEGORY_LENGTH) || 'other';
  const categoryManuallySelected = rawBody.categoryManuallySelected === true;
  const preferredLanguage =
    sanitizeUntrustedText(rawBody.preferredLanguage, MAX_LANGUAGE_CODE_LENGTH) || 'en';
  const preferredLanguageName =
    sanitizeUntrustedText(rawBody.preferredLanguageName, MAX_LANGUAGE_NAME_LENGTH) || 'English';
  const detectedLanguage =
    sanitizeUntrustedText(rawBody.detectedLanguage, MAX_LANGUAGE_CODE_LENGTH) || preferredLanguage;

  const mediaLimitations: string[] = [];

  // Validate images
  const images: ValidatedImageInput[] = [];
  if (rawBody.images !== undefined) {
    if (!Array.isArray(rawBody.images)) {
      return { ok: false, status: 400, error: 'Field "images" must be an array.' };
    }
    if (rawBody.images.length > MAX_IMAGES) {
      mediaLimitations.push(
        `Only the first ${MAX_IMAGES} images were inspected (${rawBody.images.length} submitted).`,
      );
    }
    for (const item of rawBody.images.slice(0, MAX_IMAGES)) {
      if (!isPlainRecord(item)) {
        return { ok: false, status: 400, error: 'Each image entry must be an object.' };
      }
      const name = sanitizeUntrustedText(item.name, MAX_FILENAME_LENGTH) || 'photo.jpg';
      const mimeType = normalizeMimeType(item.mimeType);
      if (typeof item.base64Data !== 'string' || !item.base64Data.trim()) {
        mediaLimitations.push(
          `Image "${name}" exceeded inline transfer limits and was omitted from AI inspection.`,
        );
        continue;
      }
      if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
        return {
          ok: false,
          status: 400,
          error: `Unsupported image format "${mimeType || 'unknown'}" for "${name}". Allowed formats: JPEG, PNG, WebP, GIF.`,
        };
      }
      const b64 = item.base64Data.replace(/\s+/g, '');
      if (!isValidBase64(b64)) {
        return {
          ok: false,
          status: 400,
          error: `Invalid base64 encoding for image "${name}".`,
        };
      }
      const bytes = estimateBase64DecodedBytes(b64);
      if (bytes > MAX_IMAGE_DECODED_BYTES) {
        return {
          ok: false,
          status: 413,
          error: `Image "${name}" exceeds the ${Math.round(MAX_IMAGE_DECODED_BYTES / (1024 * 1024))} MB inline upload limit.`,
        };
      }
      images.push({ name, mimeType, base64Data: b64 });
    }
  }

  // Validate audio
  let audio: ValidatedAudioInput | null = null;
  if (rawBody.audio !== undefined && rawBody.audio !== null) {
    if (!isPlainRecord(rawBody.audio)) {
      return { ok: false, status: 400, error: 'Field "audio" must be an object or null.' };
    }
    const name = sanitizeUntrustedText(rawBody.audio.name, MAX_FILENAME_LENGTH) || 'voice-note.webm';
    const rawMime = typeof rawBody.audio.mimeType === 'string' ? rawBody.audio.mimeType : '';
    const baseMime = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';
    const normalizedMime = normalizeMimeType(rawMime);
    const durationSec =
      typeof rawBody.audio.durationSec === 'number' && Number.isFinite(rawBody.audio.durationSec)
        ? Math.max(0, Math.min(3600, Math.round(rawBody.audio.durationSec)))
        : 0;
    const sampleTranscriptHint = sanitizeUntrustedText(
      rawBody.audio.sampleTranscriptHint,
      MAX_NOTES_LENGTH,
    );

    if (typeof rawBody.audio.base64Data === 'string' && rawBody.audio.base64Data.trim()) {
      if (!ALLOWED_AUDIO_MIMES.has(baseMime) && !ALLOWED_AUDIO_MIMES.has(normalizedMime)) {
        return {
          ok: false,
          status: 400,
          error: `Unsupported audio format "${baseMime || 'unknown'}" for "${name}". Allowed: WebM, WAV, MP3, MP4/M4A, OGG, AAC, FLAC.`,
        };
      }
      const b64 = rawBody.audio.base64Data.replace(/\s+/g, '');
      if (!isValidBase64(b64)) {
        return {
          ok: false,
          status: 400,
          error: `Invalid base64 encoding for audio "${name}".`,
        };
      }
      const bytes = estimateBase64DecodedBytes(b64);
      if (bytes > MAX_AUDIO_DECODED_BYTES) {
        return {
          ok: false,
          status: 413,
          error: `Audio "${name}" exceeds the ${Math.round(MAX_AUDIO_DECODED_BYTES / (1024 * 1024))} MB inline upload limit.`,
        };
      }
      audio = {
        name,
        mimeType: normalizedMime || baseMime,
        base64Data: b64,
        durationSec,
        sampleTranscriptHint: sampleTranscriptHint || undefined,
      };
    } else if (sampleTranscriptHint) {
      audio = {
        name,
        mimeType: normalizedMime || 'audio/wav',
        durationSec,
        sampleTranscriptHint,
      };
    } else {
      mediaLimitations.push(
        `Audio attachment "${name}" had no inline audio bytes available for live transcription.`,
      );
    }
  }

  // Validate video
  let video: ValidatedVideoInput | null = null;
  if (rawBody.video !== undefined && rawBody.video !== null) {
    if (!isPlainRecord(rawBody.video)) {
      return { ok: false, status: 400, error: 'Field "video" must be an object or null.' };
    }
    const name = sanitizeUntrustedText(rawBody.video.name, MAX_FILENAME_LENGTH) || 'video-clip.mp4';
    const rawMime = typeof rawBody.video.mimeType === 'string' ? rawBody.video.mimeType : '';
    const baseMime = rawMime.split(';')[0]?.trim().toLowerCase() ?? 'video/mp4';
    const durationSec =
      typeof rawBody.video.durationSec === 'number' && Number.isFinite(rawBody.video.durationSec)
        ? Math.max(0, Math.min(3600, Math.round(rawBody.video.durationSec)))
        : 0;

    let videoBase64: string | undefined;
    if (typeof rawBody.video.base64Data === 'string' && rawBody.video.base64Data.trim()) {
      if (!ALLOWED_VIDEO_MIMES.has(baseMime)) {
        return {
          ok: false,
          status: 400,
          error: `Unsupported video format "${baseMime || 'unknown'}" for "${name}". Allowed: MP4, WebM, MOV.`,
        };
      }
      const b64 = rawBody.video.base64Data.replace(/\s+/g, '');
      if (!isValidBase64(b64)) {
        return {
          ok: false,
          status: 400,
          error: `Invalid base64 encoding for video "${name}".`,
        };
      }
      const bytes = estimateBase64DecodedBytes(b64);
      if (bytes > MAX_VIDEO_DECODED_BYTES) {
        return {
          ok: false,
          status: 413,
          error: `Video "${name}" inline data exceeds the ${Math.round(MAX_VIDEO_DECODED_BYTES / (1024 * 1024))} MB limit.`,
        };
      }
      videoBase64 = b64;
    }

    const sampledFrames: ValidatedVideoFrame[] = [];
    if (rawBody.video.sampledFrames !== undefined) {
      if (!Array.isArray(rawBody.video.sampledFrames)) {
        return { ok: false, status: 400, error: 'Field "video.sampledFrames" must be an array.' };
      }
      for (const frame of rawBody.video.sampledFrames.slice(0, MAX_VIDEO_FRAMES)) {
        if (!isPlainRecord(frame)) {
          return { ok: false, status: 400, error: 'Each video frame entry must be an object.' };
        }
        const frameMime = normalizeMimeType(frame.mimeType || 'image/jpeg');
        if (!ALLOWED_IMAGE_MIMES.has(frameMime)) {
          return {
            ok: false,
            status: 400,
            error: `Unsupported sampled frame MIME type "${frameMime}".`,
          };
        }
        if (typeof frame.base64Data !== 'string' || !frame.base64Data.trim()) {
          return { ok: false, status: 400, error: 'Each sampled video frame requires base64Data.' };
        }
        const b64 = frame.base64Data.replace(/\s+/g, '');
        if (!isValidBase64(b64)) {
          return { ok: false, status: 400, error: 'Invalid base64 encoding in sampled video frame.' };
        }
        if (estimateBase64DecodedBytes(b64) > MAX_VIDEO_FRAME_DECODED_BYTES) {
          return {
            ok: false,
            status: 413,
            error: 'Sampled video frame exceeds 1 MB limit.',
          };
        }
        const timestampSec =
          typeof frame.timestampSec === 'number' && Number.isFinite(frame.timestampSec)
            ? Math.max(0, Math.round(frame.timestampSec))
            : 0;
        sampledFrames.push({ timestampSec, mimeType: frameMime, base64Data: b64 });
      }
    }

    if (videoBase64 || sampledFrames.length > 0) {
      video = {
        name,
        mimeType: ALLOWED_VIDEO_MIMES.has(baseMime) ? baseMime : 'video/mp4',
        durationSec,
        base64Data: videoBase64,
        sampledFrames,
      };
      if (!videoBase64 && sampledFrames.length > 0) {
        mediaLimitations.push(
          `Video "${name}" exceeded the inline upload limit; ${sampledFrames.length} visual keyframes were analyzed (audio track omitted).`,
        );
      }
    } else {
      mediaLimitations.push(
        `Video "${name}" could not be decoded into keyframes or inline bytes and was not visually inspected.`,
      );
    }
  }

  const hasText = text.length > 0;
  const hasImages = images.length > 0;
  const hasAudio = Boolean(audio);
  const hasVideo = Boolean(video);

  if (!hasText && !hasImages && !hasAudio && !hasVideo) {
    if (mediaLimitations.length > 0) {
      return {
        ok: false,
        status: 422,
        error: mediaLimitations.join(' '),
      };
    }
    return {
      ok: false,
      status: 400,
      error:
        'Please include incident text or at least one readable image, audio, or video attachment before analyzing.',
    };
  }

  return {
    ok: true,
    data: {
      text,
      additionalNotes,
      location,
      category,
      categoryManuallySelected,
      preferredLanguage,
      preferredLanguageName,
      detectedLanguage,
      images,
      audio,
      video,
      mediaLimitations,
    },
  };
}
