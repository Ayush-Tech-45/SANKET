import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  FileAudio,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  IncidentAnalysis,
  SupportedLanguage,
  VerificationItem,
  VerificationState,
} from '../types/sanket';
import {
  formatDuration,
  formatPlainTextReport,
  getCategoryLabel,
  getLanguageOption,
  isRtlLanguage,
} from '../utils/incidentLogic';

interface AnalysisViewProps {
  analysis: IncidentAnalysis | null;
  interfaceLanguage?: SupportedLanguage;
  speechRate: number;
  onBack: () => void;
  onNewReport: () => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', message: string) => void;
}

function VerificationBadge({ state }: { state: VerificationState }) {
  if (state === 'Verified') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E6B38]">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Verified</span>
      </span>
    );
  }
  if (state === 'Corroborated') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B54708]">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Corroborated</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085]">
      <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Unverified</span>
    </span>
  );
}

export function AnalysisView({
  analysis,
  interfaceLanguage = 'en',
  speechRate,
  onBack,
  onNewReport,
  onNotify,
}: AnalysisViewProps) {
  const [activeTab, setActiveTab] = useState<'user' | 'english'>('user');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab('user');
    setIsSpeaking(false);
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [analysis?.id]);

  if (!analysis) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-semibold text-[#292D29]">
          No incident selected
        </h1>
        <p className="mt-2 text-sm text-[#292D29]/75">
          Submit a new incident report or select one from My Reports to inspect its analysis.
        </p>
        <button
          type="button"
          onClick={onNewReport}
          className="mt-6 rounded-lg bg-[#35483D] px-5 py-2.5 text-sm font-medium text-[#FAF9F5]"
        >
          Open Reporting Workspace
        </button>
      </div>
    );
  }

  const localized =
    activeTab === 'english' ? analysis.englishResult : analysis.userLanguageResult;
  const detectedLangOption = getLanguageOption(analysis.detectedLanguage);
  const userLangOption = getLanguageOption(analysis.preferredLanguage);
  const isResultRtl = activeTab === 'user' && isRtlLanguage(analysis.preferredLanguage);
  const isEvidenceRtl = isRtlLanguage(analysis.detectedLanguage);
  const isPageRtl = isRtlLanguage(interfaceLanguage);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify('warning', 'Text-to-speech playback is unavailable in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${localized.summary} ${localized.voiceNoteScript}`,
    );
    const resolvedLang =
      activeTab === 'english' ? 'en-US' : userLangOption.speechCode || 'en-US';
    if (activeTab === 'user' && !userLangOption.speechCode) {
      onNotify(
        'info',
        `Native browser voice is unverified for ${userLangOption.englishName}; attempting fallback readout.`,
      );
    }
    utterance.lang = resolvedLang;
    utterance.rate = speechRate;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => {
      setIsSpeaking(false);
      onNotify('warning', 'Unable to synthesize speech for the selected voice.');
    };
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyReport = async () => {
    const content = formatPlainTextReport(analysis, activeTab);
    try {
      await navigator.clipboard.writeText(content);
      onNotify('success', 'Structured report copied to clipboard.');
    } catch {
      onNotify('warning', 'Clipboard access blocked. Use Download Report instead.');
    }
  };

  const handleDownloadReport = () => {
    const content = formatPlainTextReport(analysis, activeTab);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${analysis.id}-${localized.languageCode}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('success', `Downloaded ${analysis.id}-${localized.languageCode}.txt`);
  };

  const handleShareReport = async () => {
    const content = formatPlainTextReport(analysis, activeTab);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `SANKET Report ${analysis.id}`,
          text: content.slice(0, 500),
        });
        onNotify('success', 'Report shared.');
        return;
      } catch {
        // User cancelled or share unsupported in iframe -> fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(content);
      onNotify('info', 'Share link unavailable in preview; full report copied to clipboard.');
    } catch {
      onNotify('info', 'Use Download Report to share this incident brief offline.');
    }
  };

  const urgencyColors =
    localized.structuredFields.urgency === 'Critical'
      ? 'text-[#B42318]'
      : localized.structuredFields.urgency === 'Caution'
        ? 'text-[#B54708]'
        : 'text-[#1E6B38]';

  const groupVerification = (items: VerificationItem[]) => items;

  return (
    <div
      dir={isPageRtl ? 'rtl' : 'ltr'}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      {/* Top Action & Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DEDCD2] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#35483D] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#292D29]/75">
          <Info className="h-4 w-4 text-[#35483D]" aria-hidden="true" />
          <span>
            {analysis.analysisMode === 'gemini'
              ? 'Generated via Gemini Multimodal Intelligence — verify critical details locally'
              : 'Prototype Simulation Mode (Demonstration Data) — simulated analysis without fabricated verification'}
          </span>
        </div>
      </div>

      {/* A. INCIDENT OVERVIEW */}
      <section aria-labelledby="overview-heading" className="mt-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#292D29]/70">
          <span className="font-mono-tabular font-semibold text-[#35483D]">
            {analysis.id}
          </span>
          <span aria-hidden="true">·</span>
          <span>{getCategoryLabel(analysis.category)}</span>
          <span aria-hidden="true">·</span>
          <span>
            Detected input:{' '}
            {detectedLangOption.nativeName === detectedLangOption.englishName
              ? detectedLangOption.englishName
              : `${detectedLangOption.nativeName} (${detectedLangOption.englishName})`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{analysis.location}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {new Date(analysis.createdAt).toLocaleString()}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <h1
            id="overview-heading"
            className="max-w-3xl font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {analysis.title}
          </h1>

          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${urgencyColors}`}>
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>{localized.structuredFields.urgency} Priority</span>
          </span>
        </div>
      </section>

      {/* B. MULTILINGUAL RESULTS & ACTIONS BAR */}
      <section
        aria-label="Multilingual report results"
        className="mt-8 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-5 sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#DEDCD2] pb-5 md:flex-row md:items-center">
          {/* Two Output Language Tabs */}
          <div
            role="tablist"
            aria-label="Report output language"
            className="inline-flex rounded-lg border border-[#DEDCD2] bg-[#F3F0E8] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'user'}
              onClick={() => setActiveTab('user')}
              className={`min-h-[38px] whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                activeTab === 'user'
                  ? 'bg-[#35483D] text-[#FAF9F5]'
                  : 'text-[#292D29]/80 hover:text-[#292D29]'
              }`}
            >
              User&apos;s Language: {analysis.userLanguageResult.languageLabel}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'english'}
              onClick={() => setActiveTab('english')}
              className={`min-h-[38px] whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                activeTab === 'english'
                  ? 'bg-[#35483D] text-[#FAF9F5]'
                  : 'text-[#292D29]/80 hover:text-[#292D29]'
              }`}
            >
              English
            </button>
          </div>

          {/* Listen / Copy / Download / Share */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpeech}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8] px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#C77B5B]" aria-hidden="true" />
                  <span>Stop Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
                  <span>Listen to response</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
            >
              <Copy className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
              <span>Copy report</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
            >
              <Download className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
              <span>Download report</span>
            </button>

            <button
              type="button"
              onClick={handleShareReport}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] px-3 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
              <span>Share report</span>
            </button>
          </div>
        </div>

        {/* Localized Summary */}
        <div dir={isResultRtl ? 'rtl' : 'ltr'} className="mt-6">
          <h2 className="font-display text-sm font-semibold text-[#35483D]">
            Incident Summary ({localized.languageLabel})
          </h2>
          <p className="mt-2 max-w-4xl text-base leading-[1.7] text-[#292D29]">
            {localized.summary}
          </p>
        </div>

        {/* C. STRUCTURED INFORMATION */}
        <div dir={isResultRtl ? 'rtl' : 'ltr'} className="mt-8 border-t border-[#DEDCD2] pt-6">
          <h2 className="font-display text-sm font-semibold text-[#35483D]">
            Structured Information
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-[#292D29]/65">Incident</dt>
              <dd className="mt-1 text-sm font-medium text-[#292D29]">
                {localized.structuredFields.incident}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#292D29]/65">Location</dt>
              <dd className="mt-1 text-sm font-medium text-[#292D29]">
                {localized.structuredFields.location}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#292D29]/65">Evidence</dt>
              <dd className="mt-1 text-sm font-medium text-[#292D29]">
                {localized.structuredFields.evidenceSummary}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#292D29]/65">Reported Risk</dt>
              <dd className="mt-1 text-sm font-medium text-[#292D29]">
                {localized.structuredFields.reportedRisk}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-[#292D29]/65">Assessment</dt>
              <dd className="mt-1 text-sm font-medium text-[#292D29]">
                {localized.structuredFields.assessment}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Main 2-Column Editorial Deep Dive: Evidence | Verification & Actions */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* B. MULTIMODAL EVIDENCE */}
        <section aria-labelledby="evidence-heading" className="space-y-6 lg:col-span-6">
          <div>
            <p className="text-xs font-medium tracking-[0.08em] text-[#35483D]">
              Submitted Materials
            </p>
            <h2
              id="evidence-heading"
              className="mt-1 font-display text-xl font-semibold text-[#292D29]"
            >
              Multimodal Evidence
            </h2>
            <p className="mt-1 text-xs text-[#292D29]/70">
              Original reporter submissions paired with extracted observations and timestamps.
            </p>
          </div>

          {/* Original Text */}
          {analysis.userInputs.text && (
            <div dir={isEvidenceRtl ? 'rtl' : 'ltr'} className="border-t border-[#DEDCD2] pt-4">
              <p className="text-xs font-medium text-[#35483D]">Submitted Text</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#292D29]">
                {analysis.userInputs.text}
              </p>
            </div>
          )}

          {/* Voice Transcription */}
          {analysis.evidence.voiceTranscript && (
            <div className="border-t border-[#DEDCD2] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#35483D]">
                  <FileAudio className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Voice Transcription ({analysis.evidence.voiceTranscript.languageDetected})
                  </span>
                </span>
                <span className="font-mono-tabular text-xs text-[#292D29]/65">
                  {formatDuration(analysis.evidence.voiceTranscript.durationSec)}
                </span>
              </div>
              <p
                dir={isEvidenceRtl ? 'rtl' : 'ltr'}
                className="mt-2 text-sm leading-relaxed text-[#292D29]"
              >
                &ldquo;{analysis.evidence.voiceTranscript.original}&rdquo;
              </p>
              {analysis.evidence.voiceTranscript.english !==
                analysis.evidence.voiceTranscript.original && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#292D29]/75">
                  English translation: {analysis.evidence.voiceTranscript.english}
                </p>
              )}
              {!userLangOption.supportTier.speechToTextVerified && (
                <p className="mt-1.5 text-[11px] text-[#B54708]">
                  Note: Automatic speech-to-text accuracy for {userLangOption.englishName} is unverified in this prototype; please inspect the transcript above.
                </p>
              )}
            </div>
          )}

          {/* Image Observations */}
          {analysis.evidence.imageObservations.length > 0 && (
            <div className="border-t border-[#DEDCD2] pt-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#35483D]">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                <span>Image Observations</span>
              </p>
              <div className="mt-3 space-y-4">
                {analysis.evidence.imageObservations.map((imgObs) => (
                  <div
                    key={imgObs.filename}
                    className="flex flex-col gap-3 sm:flex-row sm:items-start"
                  >
                    {!brokenImages[imgObs.filename] ? (
                      <img
                        src={imgObs.previewUrl}
                        alt={imgObs.filename}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [imgObs.filename]: true }))
                        }
                        className="h-24 w-32 shrink-0 rounded-lg border border-[#DEDCD2] object-cover"
                      />
                    ) : (
                      <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] text-xs text-[#292D29]/60">
                        <ImageIcon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-[#292D29]/70">
                        {imgObs.filename} · {imgObs.timestamp}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#292D29]">
                        {imgObs.observation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video Observations */}
          {analysis.evidence.videoObservations && (
            <div className="border-t border-[#DEDCD2] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#35483D]">
                  <Video className="h-4 w-4" aria-hidden="true" />
                  <span>Video Observations</span>
                </span>
                <span className="font-mono-tabular text-xs text-[#292D29]/65">
                  {formatDuration(analysis.evidence.videoObservations.durationSec)}
                </span>
              </div>
              {analysis.evidence.videoObservations.previewUrl && (
                <video
                  controls
                  src={analysis.evidence.videoObservations.previewUrl}
                  className="mt-2 aspect-video w-full rounded-lg border border-[#DEDCD2] bg-[#292D29]"
                />
              )}
              <p className="mt-2 text-sm leading-relaxed text-[#292D29]">
                {analysis.evidence.videoObservations.observation}
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[#292D29]/75">
                {analysis.evidence.videoObservations.keyMoments.map((moment) => (
                  <li key={moment} className="font-mono-tabular">
                    {moment}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Media Processing Limitations (shown honestly when inline caps or codec constraints apply) */}
          {analysis.evidence.limitations && analysis.evidence.limitations.length > 0 && (
            <div className="border-t border-[#DEDCD2] pt-4">
              <p className="text-xs font-medium text-[#B54708]">Media Processing Notes</p>
              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#B54708]">
                {analysis.evidence.limitations.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span aria-hidden="true">·</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Extracted Signals */}
          <div className="border-t border-[#DEDCD2] pt-4">
            <p className="text-xs font-medium text-[#35483D]">Extracted Signals</p>
            <ul className="mt-2 space-y-1.5 text-sm text-[#292D29]/85">
              {analysis.evidence.extractedSignals.map((sig) => (
                <li key={sig} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-[#C77B5B]">
                    ·
                  </span>
                  <span>{sig}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* D. INFORMATION VERIFICATION & E. RECOMMENDED ACTIONS */}
        <div className="space-y-10 border-t border-[#DEDCD2] pt-8 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          {/* D. Information Verification */}
          <section aria-labelledby="verification-heading">
            <p className="text-xs font-medium tracking-[0.08em] text-[#35483D]">
              Epistemic Boundaries
            </p>
            <h2
              id="verification-heading"
              className="mt-1 font-display text-xl font-semibold text-[#292D29]"
            >
              Information Verification
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#292D29]/75">
              Direct reporter evidence, AI-generated observations, and official advisories are separated explicitly. AI observations are never presented as verified facts.
            </p>

            <div className="mt-4 divide-y divide-[#DEDCD2] border-t border-[#DEDCD2]">
              {groupVerification(analysis.verification).map((item) => (
                <div key={item.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <VerificationBadge state={item.state} />
                    <span className="text-xs font-medium text-[#292D29]/65">
                      Basis: {item.basis}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#292D29]">
                    {item.claim}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#292D29]/75">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* E. Recommended Actions */}
          <section
            dir={isResultRtl ? 'rtl' : 'ltr'}
            aria-labelledby="actions-heading"
            className="rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-5 sm:p-6"
          >
            <h2
              id="actions-heading"
              className="font-display text-lg font-semibold text-[#292D29]"
            >
              Recommended Actions
            </h2>
            <p className="mt-1 text-xs text-[#292D29]/70">
              Context-sensitive guidance in {localized.languageLabel}.
            </p>

            <div className="mt-4 divide-y divide-[#DEDCD2]">
              {localized.recommendedActions.map((action, index) => {
                const priorityColor =
                  action.priority === 'Immediate'
                    ? 'text-[#B42318]'
                    : action.priority === 'Precaution'
                      ? 'text-[#B54708]'
                      : 'text-[#1E6B38]';

                return (
                  <div key={`${action.title}-${index}`} className="py-4 first:pt-2 last:pb-1">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${priorityColor}`}
                    >
                      {action.priority === 'Immediate' ? (
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{action.priority} Action</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-sm font-semibold text-[#292D29]">
                      {action.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#292D29]/80">
                      {action.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
