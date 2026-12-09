import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  classifyDriveApiError,
  DRIVE_ALLOWED_MIMES,
  DRIVE_UPLOAD_LIMITS,
  GOOGLE_DRIVE_SCOPES,
  validateDrivePickedDoc,
  type DriveMediaKind,
  type DrivePickedDoc,
} from './googleDriveHelpers';

interface FirebaseAppletConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  oAuthClientId?: string;
}

const configModules = import.meta.glob('/firebase-applet-config.json', {
  eager: true,
  import: 'default',
}) as Record<string, FirebaseAppletConfig>;

const FIREBASE_CONFIG = configModules['/firebase-applet-config.json'];
const STANDALONE_GIS_CLIENT_ID =
  (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';

export interface GoogleDriveAuthStatus {
  configured: boolean;
  mode: 'firebase' | 'gis' | 'unconfigured';
  connected: boolean;
  userEmail?: string;
  userName?: string;
}

// Strict in-memory OAuth access token cache — NEVER persisted to localStorage or sessionStorage
let cachedAccessToken: string | null = null;
let cachedTokenExpiresAtMs = 0;
let currentGoogleUser: { email?: string; name?: string } | null = null;
let isSigningIn = false;

let firebaseAuthInstance: Auth | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;

function isFirebaseConfigValid(cfg?: FirebaseAppletConfig): cfg is FirebaseAppletConfig {
  return Boolean(cfg && cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

function getFirebaseAuthSetup(): { auth: Auth; provider: GoogleAuthProvider } | null {
  if (!isFirebaseConfigValid(FIREBASE_CONFIG)) return null;
  if (!firebaseAuthInstance) {
    const app = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);
    firebaseAuthInstance = getAuth(app);
    googleProviderInstance = new GoogleAuthProvider();
    for (const scope of GOOGLE_DRIVE_SCOPES) {
      googleProviderInstance.addScope(scope);
    }
    googleProviderInstance.setCustomParameters({ prompt: 'select_account' });
  }
  return { auth: firebaseAuthInstance, provider: googleProviderInstance! };
}

export function getGoogleDriveAuthStatus(): GoogleDriveAuthStatus {
  const fb = getFirebaseAuthSetup();
  const hasValidToken = Boolean(cachedAccessToken && Date.now() < cachedTokenExpiresAtMs);
  if (fb) {
    return {
      configured: true,
      mode: 'firebase',
      connected: hasValidToken,
      userEmail: currentGoogleUser?.email,
      userName: currentGoogleUser?.name,
    };
  }
  if (STANDALONE_GIS_CLIENT_ID) {
    return {
      configured: true,
      mode: 'gis',
      connected: hasValidToken,
      userEmail: currentGoogleUser?.email,
      userName: currentGoogleUser?.name,
    };
  }
  return {
    configured: false,
    mode: 'unconfigured',
    connected: false,
  };
}

export function clearDriveTokenCache(): void {
  cachedAccessToken = null;
  cachedTokenExpiresAtMs = 0;
}

export function subscribeGoogleDriveAuth(
  onStatusChange: (status: GoogleDriveAuthStatus) => void,
): () => void {
  const fb = getFirebaseAuthSetup();
  if (!fb) {
    onStatusChange(getGoogleDriveAuthStatus());
    return () => {};
  }

  return onAuthStateChanged(fb.auth, (user: User | null) => {
    if (user) {
      currentGoogleUser = {
        email: user.email ?? undefined,
        name: user.displayName ?? undefined,
      };
      if (!cachedAccessToken && !isSigningIn) {
        clearDriveTokenCache();
      }
    } else {
      currentGoogleUser = null;
      clearDriveTokenCache();
    }
    onStatusChange(getGoogleDriveAuthStatus());
  });
}

// Script loaders for official Google Picker + optional standalone GIS
interface GooglePickerGlobals {
  gapi?: {
    load: (api: string, callback: () => void) => void;
  };
  google?: {
    picker?: {
      ViewId: { DOCS: string };
      Feature: { MULTISELECT_ENABLED: string };
      Action: { PICKED: string; CANCEL: string };
      DocsView: new (viewId?: string) => {
        setMimeTypes: (mimes: string) => unknown;
        setIncludeFolders: (include: boolean) => unknown;
      };
      PickerBuilder: new () => {
        addView: (view: unknown) => unknown;
        setOAuthToken: (token: string) => unknown;
        setOrigin: (origin: string) => unknown;
        setAppId: (appId: string) => unknown;
        setCallback: (cb: (data: { action: string; docs?: DrivePickedDoc[] }) => void) => unknown;
        enableFeature: (feature: string) => unknown;
        setTitle: (title: string) => unknown;
        build: () => { setVisible: (visible: boolean) => void };
      };
    };
    accounts?: {
      oauth2?: {
        initTokenClient: (config: {
          client_id: string;
          scope: string;
          callback: (resp: { access_token?: string; expires_in?: number; error?: string }) => void;
          error_callback?: (err: { type?: string }) => void;
        }) => { requestAccessToken: (opts?: { prompt?: string }) => void };
        revoke?: (token: string, done?: () => void) => void;
      };
    };
  };
}

function loadScriptOnce(src: string, checkReady: () => boolean): Promise<void> {
  if (checkReady()) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (checkReady()) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error(`Failed to load Google script: ${src}`)),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    const timer = window.setTimeout(() => {
      reject(new Error('Timed out loading Google Picker services. Check network connectivity.'));
    }, 12_000);

    script.onload = () => {
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Network error while loading Google Picker API.'));
    };
    document.head.appendChild(script);
  });
}

async function ensurePickerLoaded(): Promise<NonNullable<NonNullable<GooglePickerGlobals['google']>['picker']>> {
  const win = window as unknown as GooglePickerGlobals;
  await loadScriptOnce('https://apis.google.com/js/api.js', () => Boolean(win.gapi));

  if (!win.gapi) {
    throw new Error('Google API loader unavailable in this browser.');
  }

  if (!win.google?.picker) {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(
        () => reject(new Error('Timed out initializing Google Picker widget.')),
        10_000,
      );
      win.gapi!.load('picker', () => {
        window.clearTimeout(timer);
        resolve();
      });
    });
  }

  if (!win.google?.picker) {
    throw new Error('Google Picker library failed to initialize.');
  }

  return win.google.picker;
}

async function requestGisAccessToken(): Promise<string> {
  if (!STANDALONE_GIS_CLIENT_ID) {
    throw new Error(
      'Google Drive integration requires Firebase OAuth provisioning or VITE_GOOGLE_CLIENT_ID.',
    );
  }
  const win = window as unknown as GooglePickerGlobals;
  await loadScriptOnce('https://accounts.google.com/gsi/client', () =>
    Boolean(win.google?.accounts?.oauth2),
  );

  const oauth2 = win.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google Identity Services could not be initialized.');
  }

  return new Promise<string>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: STANDALONE_GIS_CLIENT_ID,
      scope: GOOGLE_DRIVE_SCOPES.join(' '),
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(new Error(resp.error || 'Google authorization was cancelled or declined.'));
          return;
        }
        cachedAccessToken = resp.access_token;
        cachedTokenExpiresAtMs = Date.now() + Math.max(300, (resp.expires_in ?? 3500) - 60) * 1000;
        resolve(resp.access_token);
      },
      error_callback: () => {
        reject(new Error('Google authorization popup closed before completing sign-in.'));
      },
    });
    client.requestAccessToken({ prompt: 'consent' });
  });
}

export async function connectGoogleDriveAccount(): Promise<{
  accessToken: string;
  status: GoogleDriveAuthStatus;
}> {
  if (cachedAccessToken && Date.now() < cachedTokenExpiresAtMs) {
    return { accessToken: cachedAccessToken, status: getGoogleDriveAuthStatus() };
  }

  const fb = getFirebaseAuthSetup();
  if (fb) {
    try {
      isSigningIn = true;
      const result = await signInWithPopup(fb.auth, fb.provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error(
          'Google sign-in completed, but no Drive access token was granted. Please allow Google Drive permissions when prompted.',
        );
      }
      cachedAccessToken = credential.accessToken;
      // OAuth access tokens typically live 60 minutes; refresh proactively after 50 minutes
      cachedTokenExpiresAtMs = Date.now() + 50 * 60 * 1000;
      currentGoogleUser = {
        email: result.user.email ?? undefined,
        name: result.user.displayName ?? undefined,
      };
      return {
        accessToken: cachedAccessToken,
        status: getGoogleDriveAuthStatus(),
      };
    } catch (err) {
      clearDriveTokenCache();
      const message =
        err instanceof Error
          ? err.message
          : 'Google sign-in failed or was cancelled.';
      if (message.includes('popup-closed-by-user') || message.includes('cancelled-popup-request')) {
        throw new Error('Google sign-in popup was closed before completing authorization.');
      }
      throw new Error(message);
    } finally {
      isSigningIn = false;
    }
  }

  if (STANDALONE_GIS_CLIENT_ID) {
    const token = await requestGisAccessToken();
    return { accessToken: token, status: getGoogleDriveAuthStatus() };
  }

  throw new Error(
    'Google Drive is not configured in this environment. Missing Firebase OAuth config or VITE_GOOGLE_CLIENT_ID.',
  );
}

export async function disconnectGoogleDriveAccount(): Promise<void> {
  const fb = getFirebaseAuthSetup();
  const win = window as unknown as GooglePickerGlobals;
  if (cachedAccessToken && win.google?.accounts?.oauth2?.revoke) {
    try {
      win.google.accounts.oauth2.revoke(cachedAccessToken);
    } catch {
      // Ignore revoke errors on cleanup
    }
  }
  clearDriveTokenCache();
  currentGoogleUser = null;
  if (fb) {
    await signOut(fb.auth);
  }
}

export interface DriveSelectionOutcome {
  cancelled: boolean;
  files: File[];
  errors: string[];
}

export async function pickAndDownloadFromGoogleDrive(
  kind: DriveMediaKind,
): Promise<DriveSelectionOutcome> {
  const { accessToken } = await connectGoogleDriveAccount();
  const pickerApi = await ensurePickerLoaded();

  const pickerOrigin =
    typeof window !== 'undefined' &&
    window.location.ancestorOrigins &&
    window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  const pickedResult = await new Promise<{ cancelled: boolean; docs: DrivePickedDoc[] }>(
    (resolve) => {
      const docsView = new pickerApi.DocsView(pickerApi.ViewId.DOCS);
      docsView.setMimeTypes(DRIVE_ALLOWED_MIMES[kind].join(','));
      docsView.setIncludeFolders(true);

      const builder = new pickerApi.PickerBuilder();
      builder.addView(docsView);
      builder.setOAuthToken(accessToken);
      builder.setOrigin(pickerOrigin);
      if (FIREBASE_CONFIG?.messagingSenderId) {
        builder.setAppId(FIREBASE_CONFIG.messagingSenderId);
      }
      builder.setTitle(
        kind === 'image'
          ? 'Select photos from Google Drive'
          : kind === 'audio'
            ? 'Select audio file from Google Drive'
            : 'Select video clip from Google Drive',
      );
      if (kind === 'image') {
        builder.enableFeature(pickerApi.Feature.MULTISELECT_ENABLED);
      }

      builder.setCallback((data) => {
        if (data.action === pickerApi.Action.PICKED) {
          resolve({ cancelled: false, docs: data.docs ?? [] });
        } else if (data.action === pickerApi.Action.CANCEL) {
          resolve({ cancelled: true, docs: [] });
        }
      });

      const picker = builder.build();
      picker.setVisible(true);
    },
  );

  if (pickedResult.cancelled || pickedResult.docs.length === 0) {
    return { cancelled: true, files: [], errors: [] };
  }

  const files: File[] = [];
  const errors: string[] = [];

  for (const doc of pickedResult.docs) {
    const precheck = validateDrivePickedDoc(doc, kind);
    if (!precheck.ok) {
      if (precheck.error) errors.push(precheck.error);
      continue;
    }

    try {
      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(doc.id)}?alt=media&supportsAllDrives=true`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!res.ok) {
        const classified = classifyDriveApiError(res.status);
        if (classified.shouldClearToken) {
          clearDriveTokenCache();
        }
        errors.push(classified.message);
        if (classified.code === 'TOKEN_EXPIRED') {
          break;
        }
        continue;
      }

      const blob = await res.blob();
      const maxBytes = DRIVE_UPLOAD_LIMITS[kind];
      if (blob.size > maxBytes) {
        const limitMb = Math.round(maxBytes / (1024 * 1024));
        errors.push(`"${doc.name}" exceeds the ${limitMb} MB ${kind} upload limit.`);
        continue;
      }

      const finalMime = precheck.resolvedMimeType || blob.type;
      const convertedFile = new File([blob], doc.name, {
        type: finalMime,
        lastModified: Date.now(),
      });
      files.push(convertedFile);
    } catch {
      errors.push(
        `Network error downloading "${doc.name}" from Google Drive. Please check your connection and try again.`,
      );
    }
  }

  return { cancelled: false, files, errors };
}
