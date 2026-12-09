import { useEffect } from 'react';
import { HardDrive, Loader2, LogOut, X } from 'lucide-react';
import type { DriveMediaKind } from '../utils/googleDriveHelpers';
import type { GoogleDriveAuthStatus } from '../utils/googleDrive';

interface FileSourceModalProps {
  open: boolean;
  mediaKind: DriveMediaKind;
  authStatus: GoogleDriveAuthStatus;
  isBusy: boolean;
  errorMessage: string;
  onClose: () => void;
  onSelectLocal: () => void;
  onSelectGoogleDrive: () => void;
  onDisconnectGoogle: () => void;
}

function getKindMeta(kind: DriveMediaKind) {
  if (kind === 'image') {
    return {
      title: 'Add Photos',
      hint: 'Supports JPEG, PNG, WebP, or GIF up to 15 MB (multiple selection enabled).',
    };
  }
  if (kind === 'audio') {
    return {
      title: 'Upload Audio',
      hint: 'Supports MP3, WAV, M4A, OGG, AAC, FLAC, or WebM up to 20 MB.',
    };
  }
  return {
    title: 'Upload Video',
    hint: 'Supports MP4, WebM, or MOV video clips up to 50 MB.',
  };
}

export function FileSourceModal({
  open,
  mediaKind,
  authStatus,
  isBusy,
  errorMessage,
  onClose,
  onSelectLocal,
  onSelectGoogleDrive,
  onDisconnectGoogle,
}: FileSourceModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isBusy, onClose]);

  if (!open) return null;

  const meta = getKindMeta(mediaKind);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="file-source-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#292D29]/45 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-6 text-[#292D29]">
        <div className="flex items-start justify-between gap-4 border-b border-[#DEDCD2] pb-4">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#35483D]">
              Choose File Source
            </p>
            <h2
              id="file-source-title"
              className="mt-1 font-display text-xl font-semibold text-[#292D29]"
            >
              {meta.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#292D29]/70">{meta.hint}</p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Close file source dialog"
            className="rounded-lg p-2 text-[#292D29]/70 transition-colors hover:bg-[#F3F0E8] hover:text-[#292D29] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={onSelectLocal}
            className="flex w-full items-center gap-3.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-4 py-3.5 text-left transition-colors hover:border-[#35483D] hover:bg-[#FAF9F5] disabled:opacity-60"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#35483D] text-[#FAF9F5]">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[#292D29]">
                Browse Local Device
              </span>
              <span className="block text-xs text-[#292D29]/70">
                Select files directly from this computer or phone
              </span>
            </span>
          </button>

          {authStatus.configured ? (
            <div className="rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] p-3.5">
              {authStatus.connected ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-[#292D29]/75">
                      Connected as{' '}
                      <strong className="font-medium text-[#35483D]">
                        {authStatus.userEmail || authStatus.userName || 'Google Account'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={onDisconnectGoogle}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#B42318] hover:underline disabled:opacity-50"
                    >
                      <LogOut className="h-3 w-3" aria-hidden="true" />
                      <span>Disconnect</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={onSelectGoogleDrive}
                    className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#35483D] px-4 py-2.5 text-sm font-medium text-[#FAF9F5] transition-colors hover:bg-[#2a3930] disabled:opacity-70"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Opening Google Drive...</span>
                      </>
                    ) : (
                      <span>Browse Google Drive</span>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-[#292D29]/75">
                    Sign in with Google to browse only the files you select via the official Google Drive Picker.
                  </p>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={onSelectGoogleDrive}
                    aria-label="Browse Google Drive — Sign in with Google"
                    className="gsi-material-button flex w-full items-center justify-center gap-3 rounded-lg border border-[#747775]/40 bg-white px-4 py-2.5 text-sm font-medium text-[#1F1F1F] transition-colors hover:bg-[#F8F9FA] disabled:opacity-70"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#35483D]" aria-hidden="true" />
                        <span>Connecting Google Drive...</span>
                      </>
                    ) : (
                      <>
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                        </svg>
                        <span>Browse Google Drive</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/45 p-3.5 text-xs leading-relaxed text-[#292D29]/80">
              <p className="font-semibold text-[#292D29]">Google Drive Not Configured</p>
              <p className="mt-1">
                Google Drive Picker requires Firebase OAuth configuration (<code className="font-mono-tabular">firebase-applet-config.json</code>) or <code className="font-mono-tabular">VITE_GOOGLE_CLIENT_ID</code> in your environment. You can still use <strong>Browse Local Device</strong> above.
              </p>
            </div>
          )}

          {errorMessage && (
            <p role="alert" className="text-xs leading-relaxed text-[#B42318]">
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
