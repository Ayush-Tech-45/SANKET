import { useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  AppView,
  ComposerPayload,
  IncidentAnalysis,
  SupportedLanguage,
  ToastMessage,
  UserProfile,
} from './types/sanket';
import { INITIAL_ALERTS, INITIAL_REPORTS } from './data/seedData';
import {
  buildSimulatedAnalysis,
  detectLanguageFromText,
  generateIncidentId,
  getCategoryLabel,
  getLanguageOption,
} from './utils/incidentLogic';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { DashboardView } from './components/DashboardView';
import { AnalysisView } from './components/AnalysisView';
import { ExploreAlertsView } from './components/ExploreAlertsView';
import { MyReportsView } from './components/MyReportsView';
import { SettingsView } from './components/SettingsView';
import { SignInModal } from './components/SignInModal';
import { ToastContainer } from './components/ToastContainer';

const STORAGE_KEYS = {
  reports: 'sanket_reports_v1',
  settings: 'sanket_settings_v1',
  profile: 'sanket_profile_v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  interfaceLanguage: 'en',
  defaultOutputLanguage: 'mr',
  autoDetectLanguage: true,
  speechRate: 1.0,
  autoAttachLocation: false,
  preferOfflineSimulation: false,
};

const DEFAULT_PROFILE: UserProfile = {
  signedIn: false,
  name: 'Guest Reporter',
  role: 'Citizen Reporter',
  region: 'Pune, Maharashtra',
  preferredLanguage: 'mr',
};

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' || params.get('view') === 'dashboard') {
    return 'dashboard';
  }
  const viewParam = params.get('view');
  if (
    viewParam === 'alerts' ||
    viewParam === 'reports' ||
    viewParam === 'settings'
  ) {
    return viewParam;
  }
  return 'landing';
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [previousView, setPreviousView] = useState<AppView>('dashboard');
  const [reports, setReports] = useState<IncidentAnalysis[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.reports);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return INITIAL_REPORTS;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.settings);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    return DEFAULT_SETTINGS;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.profile);
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    return DEFAULT_PROFILE;
  });

  const [selectedReportId, setSelectedReportId] = useState<string | null>(
    INITIAL_REPORTS[0]?.id ?? null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [apiErrorPayload, setApiErrorPayload] = useState<{
    message: string;
    pendingPayload: ComposerPayload;
  } | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const pendingAnchorRef = useRef<string | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        } else {
          setGeminiConfigured(false);
        }
      })
      .catch(() => setGeminiConfigured(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
    } catch {
      // Ignore quota errors on blob URLs
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(userProfile));
    } catch {
      // Ignore
    }
  }, [userProfile]);

  useEffect(() => {
    if (view === 'landing' && pendingAnchorRef.current) {
      const anchor = pendingAnchorRef.current;
      pendingAnchorRef.current = null;
      if (anchor === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setTimeout(() => {
          document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [view]);

  const addToast = (
    type: ToastMessage['type'],
    message: string,
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleNavigate = (nextView: AppView, anchorId?: string) => {
    if (anchorId) {
      pendingAnchorRef.current = anchorId;
      if (nextView === view && nextView === 'landing') {
        if (anchorId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
        }
        pendingAnchorRef.current = null;
        return;
      }
    }
    if (nextView !== 'analysis') {
      setPreviousView(view);
    }
    setView(nextView);
  };

  const finalizeReport = (analysis: IncidentAnalysis) => {
    setReports((prev) => [analysis, ...prev]);
    setSelectedReportId(analysis.id);
    setPreviousView('dashboard');
    setView('analysis');
    setApiErrorPayload(null);
  };

  const runSimulation = (payload: ComposerPayload) => {
    const seq = 413 + reports.length;
    const simulated = buildSimulatedAnalysis(payload, seq, INITIAL_ALERTS);
    finalizeReport(simulated);
    addToast('success', `Incident ${simulated.id} analyzed in Prototype Simulation Mode.`);
  };

  const handleSubmitReport = async (payload: ComposerPayload) => {
    setIsSubmitting(true);
    setApiErrorPayload(null);

    const detectedLang = payload.autoDetectLanguage
      ? detectLanguageFromText(payload.text || payload.audio?.sampleTranscriptHint || '')
      : payload.preferredLanguage;
    const targetUserLang =
      payload.preferredLanguage === 'en' && detectedLang !== 'en'
        ? detectedLang
        : payload.preferredLanguage;

    if (settings.preferOfflineSimulation || geminiConfigured === false) {
      await new Promise((r) => setTimeout(r, 650));
      setIsSubmitting(false);
      runSimulation(payload);
      return;
    }

    try {
      const langOption = getLanguageOption(targetUserLang);
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: payload.text,
          additionalNotes: payload.additionalNotes,
          location: payload.location,
          category: getCategoryLabel(payload.category),
          preferredLanguage: targetUserLang,
          preferredLanguageName: langOption.englishName,
          detectedLanguage: detectedLang,
          images: payload.images
            .filter((img) => Boolean(img.base64Data))
            .map((img) => ({
              name: img.name,
              mimeType: img.mimeType,
              base64Data: img.base64Data,
            })),
          audio: payload.audio?.base64Data
            ? {
                name: payload.audio.name,
                mimeType: payload.audio.mimeType,
                base64Data: payload.audio.base64Data,
                durationSec: payload.audio.durationSec,
              }
            : null,
          video: payload.video
            ? { name: payload.video.name, durationSec: payload.video.durationSec }
            : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsSubmitting(false);
        setApiErrorPayload({
          message: data?.error || 'Unable to reach Gemini analysis service.',
          pendingPayload: payload,
        });
        addToast('error', 'Gemini analysis request failed. You can retry or run prototype simulation.');
        return;
      }

      if (data.mode === 'simulated') {
        setIsSubmitting(false);
        runSimulation(payload);
        return;
      }

      const raw = data.result || {};
      const seq = 413 + reports.length;
      const baseSim = buildSimulatedAnalysis(payload, seq, INITIAL_ALERTS);

      const mapLocalized = (
        src: Record<string, unknown> | undefined,
        fallback: IncidentAnalysis['englishResult'],
      ): IncidentAnalysis['englishResult'] => {
        if (!src) return fallback;
        const urgencyRaw = String(src.urgency || fallback.structuredFields.urgency);
        const urgency =
          urgencyRaw === 'Critical' || urgencyRaw === 'Advisory' ? urgencyRaw : 'Caution';
        const actionsRaw = Array.isArray(src.recommendedActions)
          ? src.recommendedActions
          : [];
        const recommendedActions: IncidentAnalysis['englishResult']['recommendedActions'] =
          actionsRaw.length > 0
            ? actionsRaw.map((a: Record<string, unknown>) => {
                const priority: 'Immediate' | 'Precaution' | 'Follow-up' =
                  a.priority === 'Immediate'
                    ? 'Immediate'
                    : a.priority === 'Follow-up'
                      ? 'Follow-up'
                      : 'Precaution';
                return {
                  priority,
                  title: String(a.title || ''),
                  detail: String(a.detail || ''),
                };
              })
            : fallback.recommendedActions;

        return {
          ...fallback,
          summary: String(src.summary || fallback.summary),
          voiceNoteScript: String(src.voiceNoteScript || fallback.voiceNoteScript),
          structuredFields: {
            incident: String(src.incident || fallback.structuredFields.incident),
            location: String(src.location || fallback.structuredFields.location),
            evidenceSummary: String(
              src.evidenceSummary || fallback.structuredFields.evidenceSummary,
            ),
            reportedRisk: String(
              src.reportedRisk || fallback.structuredFields.reportedRisk,
            ),
            assessment: String(src.assessment || fallback.structuredFields.assessment),
            urgency,
          },
          recommendedActions,
        };
      };

      const geminiObservations: string[] = Array.isArray(raw.imageObservations)
        ? raw.imageObservations.map(String)
        : [];

      const geminiAnalysis: IncidentAnalysis = {
        ...baseSim,
        id: generateIncidentId(seq),
        title: String(raw.title || baseSim.title),
        analysisMode: 'gemini',
        evidence: {
          ...baseSim.evidence,
          voiceTranscript: payload.audio
            ? {
                original: String(
                  raw.voiceTranscriptOriginal ||
                    baseSim.evidence.voiceTranscript?.original ||
                    '',
                ),
                english: String(
                  raw.voiceTranscriptEnglish ||
                    baseSim.evidence.voiceTranscript?.english ||
                    '',
                ),
                durationSec: payload.audio.durationSec,
                languageDetected: String(
                  raw.detectedLanguageName ||
                    getLanguageOption(baseSim.detectedLanguage).englishName,
                ),
              }
            : undefined,
          imageObservations: baseSim.evidence.imageObservations.map((img, i) => ({
            ...img,
            observation: geminiObservations[i] || img.observation,
          })),
          extractedSignals:
            Array.isArray(raw.extractedSignals) && raw.extractedSignals.length > 0
              ? raw.extractedSignals.map(String)
              : baseSim.evidence.extractedSignals,
        },
        verification: baseSim.verification.map((item) =>
          item.basis === 'AI Inference'
            ? {
                ...item,
                detail:
                  'Generated by Gemini multimodal analysis from submitted evidence. Advisory inference is never presented as an independently verified fact.',
              }
            : item,
        ),
        userLanguageResult: mapLocalized(raw.userLanguageResult, baseSim.userLanguageResult),
        englishResult: mapLocalized(raw.englishResult, baseSim.englishResult),
      };

      setIsSubmitting(false);
      finalizeReport(geminiAnalysis);
      addToast('success', `Incident ${geminiAnalysis.id} analyzed with Gemini.`);
    } catch (err) {
      setIsSubmitting(false);
      const message = err instanceof Error ? err.message : 'Network error';
      setApiErrorPayload({
        message,
        pendingPayload: payload,
      });
      addToast('error', 'Connection error during analysis.');
    }
  };

  const handleChangeInterfaceLanguage = (lang: SupportedLanguage) => {
    setSettings((prev) => ({
      ...prev,
      interfaceLanguage: lang,
      defaultOutputLanguage: lang === 'en' ? prev.defaultOutputLanguage : lang,
    }));
    addToast('info', `Language set to ${getLanguageOption(lang).nativeName}.`);
  };

  const handleResetDemoData = () => {
    setReports(INITIAL_REPORTS);
    setSelectedReportId(INITIAL_REPORTS[0]?.id ?? null);
    addToast('info', 'Demonstration reports restored.');
  };

  const activeReport =
    reports.find((r) => r.id === selectedReportId) ?? reports[0] ?? null;

  return (
    <div className="min-h-screen bg-[#F3F0E8] text-[#292D29]">
      <Navbar
        currentView={view}
        interfaceLanguage={settings.interfaceLanguage}
        userProfile={userProfile}
        reportCount={reports.length}
        alertCount={INITIAL_ALERTS.length}
        onNavigate={handleNavigate}
        onChangeLanguage={handleChangeInterfaceLanguage}
        onOpenSignIn={() => setSignInOpen(true)}
      />

      <main className="transition-opacity duration-150">
        {view === 'landing' && (
          <LandingPage
            interfaceLanguage={settings.interfaceLanguage}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'dashboard' && (
          <DashboardView
            interfaceLanguage={settings.interfaceLanguage}
            settings={settings}
            userProfile={userProfile}
            reports={reports}
            alerts={INITIAL_ALERTS}
            isSubmitting={isSubmitting}
            geminiConfigured={geminiConfigured}
            apiError={apiErrorPayload}
            onRunSimulationFallback={runSimulation}
            onDismissApiError={() => setApiErrorPayload(null)}
            onSubmitReport={handleSubmitReport}
            onSelectReport={(id) => {
              setSelectedReportId(id);
              setPreviousView('dashboard');
              setView('analysis');
            }}
            onNavigate={(next) => handleNavigate(next)}
            onNotify={addToast}
          />
        )}

        {view === 'analysis' && (
          <AnalysisView
            analysis={activeReport}
            interfaceLanguage={settings.interfaceLanguage}
            speechRate={settings.speechRate}
            onBack={() =>
              setView(
                previousView === 'reports' || previousView === 'dashboard'
                  ? previousView
                  : 'dashboard',
              )
            }
            onNewReport={() => handleNavigate('dashboard')}
            onNotify={addToast}
          />
        )}

        {view === 'alerts' && (
          <ExploreAlertsView
            alerts={INITIAL_ALERTS}
            interfaceLanguage={settings.interfaceLanguage}
            onCreateReportFromAlert={(loc) => {
              setUserProfile((prev) => ({ ...prev, region: loc }));
              handleNavigate('dashboard');
              addToast('info', `Pre-selected region context: ${loc}`);
            }}
          />
        )}

        {view === 'reports' && (
          <MyReportsView
            reports={reports}
            interfaceLanguage={settings.interfaceLanguage}
            onSelectReport={(id) => {
              setSelectedReportId(id);
              setPreviousView('reports');
              setView('analysis');
            }}
            onNewReport={() => handleNavigate('dashboard')}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            settings={settings}
            userProfile={userProfile}
            geminiConfigured={geminiConfigured}
            onUpdateSettings={(next) => {
              setSettings(next);
              addToast('success', 'Settings saved.');
            }}
            onOpenSignIn={() => setSignInOpen(true)}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <SignInModal
        open={signInOpen}
        profile={userProfile}
        onClose={() => setSignInOpen(false)}
        onSaveProfile={(updated) => {
          setUserProfile(updated);
          if (updated.signedIn) {
            setSettings((prev) => ({
              ...prev,
              defaultOutputLanguage: updated.preferredLanguage,
            }));
            addToast('success', `Signed in as ${updated.name}.`);
          } else {
            addToast('info', 'Signed out to guest session.');
          }
        }}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
