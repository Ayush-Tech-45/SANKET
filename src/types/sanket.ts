export type AppView =
  | 'landing'
  | 'dashboard'
  | 'analysis'
  | 'alerts'
  | 'reports'
  | 'settings';

export type SupportedLanguage = string;

export interface LanguageSupportTier {
  text: boolean;
  speechToTextVerified: boolean;
  videoSpeechVerified: boolean;
  uiLocalized: boolean;
}

export interface LanguageOption {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  regionGroup: 'Indian' | 'International';
  speechCode?: string;
  rtl?: boolean;
  supportTier: LanguageSupportTier;
}

export type IncidentCategory =
  | 'flooding'
  | 'infrastructure'
  | 'medical'
  | 'fire'
  | 'weather'
  | 'utility'
  | 'other';

export type ReportStatus =
  | 'Submitted'
  | 'Processing'
  | 'Analysis Complete'
  | 'Verification Pending';

export type VerificationState = 'Verified' | 'Corroborated' | 'Unverified';

export type EvidenceBasis = 'Direct Evidence' | 'AI Inference' | 'Official Source';

export interface VerificationItem {
  id: string;
  claim: string;
  state: VerificationState;
  basis: EvidenceBasis;
  detail: string;
  sourceName?: string;
}

export interface ImageEvidenceInput {
  id: string;
  name: string;
  sizeBytes: number;
  url: string;
  mimeType: string;
  base64Data?: string;
  inlineLimitExceeded?: boolean;
  origin?: 'local' | 'google-drive';
}

export interface AudioEvidenceInput {
  name: string;
  durationSec: number;
  url: string;
  mimeType: string;
  source: 'recorded' | 'uploaded';
  sampleTranscriptHint?: string;
  sampleTranscriptEnglish?: string;
  base64Data?: string;
  inlineLimitExceeded?: boolean;
  origin?: 'local' | 'google-drive';
}

export interface VideoSampledFrame {
  timestampSec: number;
  mimeType: string;
  base64Data: string;
}

export interface VideoEvidenceInput {
  name: string;
  sizeBytes: number;
  durationSec: number;
  url: string;
  mimeType: string;
  source: 'recorded' | 'uploaded';
  base64Data?: string;
  sampledFrames?: VideoSampledFrame[];
  origin?: 'local' | 'google-drive';
}

export interface MultimodalEvidence {
  voiceTranscript?: {
    original: string;
    english: string;
    durationSec: number;
    languageDetected: string;
  };
  imageObservations: Array<{
    filename: string;
    previewUrl: string;
    observation: string;
    timestamp: string;
  }>;
  videoObservations?: {
    filename: string;
    previewUrl: string;
    observation: string;
    keyMoments: string[];
    durationSec: number;
  };
  extractedSignals: string[];
  limitations?: string[];
}

export interface StructuredIncidentFields {
  incident: string;
  location: string;
  evidenceSummary: string;
  reportedRisk: string;
  assessment: string;
  urgency: 'Critical' | 'Caution' | 'Advisory';
}

export interface RecommendedAction {
  priority: 'Immediate' | 'Precaution' | 'Follow-up';
  title: string;
  detail: string;
}

export interface LocalizedAnalysisContent {
  languageCode: SupportedLanguage;
  languageLabel: string;
  summary: string;
  structuredFields: StructuredIncidentFields;
  recommendedActions: RecommendedAction[];
  voiceNoteScript: string;
}

export interface IncidentAnalysis {
  id: string;
  title: string;
  category: IncidentCategory;
  createdAt: string;
  location: string;
  coordinates?: { lat: number; lng: number };
  detectedLanguage: SupportedLanguage;
  preferredLanguage: SupportedLanguage;
  status: ReportStatus;
  analysisMode: 'gemini' | 'simulated';
  userInputs: {
    text: string;
    additionalNotes: string;
    hasVoice: boolean;
    voiceDurationSec?: number;
    images: Array<{ name: string; url: string }>;
    video?: { name: string; url: string; durationSec?: number };
  };
  evidence: MultimodalEvidence;
  verification: VerificationItem[];
  userLanguageResult: LocalizedAnalysisContent;
  englishResult: LocalizedAnalysisContent;
}

export type CategoryConfidence = 'high' | 'medium' | 'low';

export interface CategoryDetectionResult {
  category: IncidentCategory | '';
  confidence: CategoryConfidence;
  ambiguous: boolean;
  source: 'heuristic' | 'gemini' | 'manual' | 'idle';
  reason: string;
}

export interface OfficialAlert {
  id: string;
  title: string;
  category: string;
  source: string;
  sourceType:
    | 'Official Meteorological'
    | 'Civil Defense'
    | 'Municipal Authority'
    | 'Public Health';
  publishedAt: string;
  location: string;
  severity: 'Critical' | 'Caution' | 'Advisory';
  summary: string;
  guidance: string[];
  sourceUrl: string;
  bulletinCode: string;
  isDemoData: true;
}

export interface ComposerPayload {
  text: string;
  additionalNotes: string;
  location: string;
  coordinates?: { lat: number; lng: number };
  category: IncidentCategory;
  categoryManuallySelected?: boolean;
  preferredLanguage: SupportedLanguage;
  autoDetectLanguage: boolean;
  audio?: AudioEvidenceInput | null;
  images: ImageEvidenceInput[];
  video?: VideoEvidenceInput | null;
}

export interface UserProfile {
  signedIn: boolean;
  name: string;
  role: 'Citizen Reporter' | 'Community Coordinator' | 'Field Responder';
  region: string;
  preferredLanguage: SupportedLanguage;
}

export interface AppSettings {
  interfaceLanguage: SupportedLanguage;
  defaultOutputLanguage: SupportedLanguage;
  autoDetectLanguage: boolean;
  speechRate: number;
  autoAttachLocation: boolean;
  preferOfflineSimulation: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}
