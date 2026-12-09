import type {
  CategoryDetectionResult,
  ComposerPayload,
  IncidentAnalysis,
  IncidentCategory,
  LanguageOption,
  LocalizedAnalysisContent,
  OfficialAlert,
  ReportStatus,
  SupportedLanguage,
  VerificationItem,
} from '../types/sanket';
import { LANGUAGE_CATALOGUE } from '../data/languages';

export const INCIDENT_CATEGORIES: Array<{ value: IncidentCategory; label: string }> = [
  { value: 'flooding', label: 'Flooding & Waterlogging' },
  { value: 'infrastructure', label: 'Road & Infrastructure' },
  { value: 'utility', label: 'Power & Utility Outage' },
  { value: 'weather', label: 'Severe Weather Hazard' },
  { value: 'medical', label: 'Medical & Public Health' },
  { value: 'fire', label: 'Fire & Smoke Hazard' },
  { value: 'other', label: 'Other Community Incident' },
];

export interface UiCopySet {
  tagline: string;
  heroHeadline: string;
  heroSubtext: string;
  reportCta: string;
  howItWorksCta: string;
  welcomeKicker: string;
  welcomeHeadline: string;
  welcomeDesc: string;
  analyzeCta: string;
}

export const UI_LABELS: Record<string, UiCopySet> = {
  en: {
    tagline: 'Every Voice Matters. Every Language Counts.',
    heroHeadline: 'Understanding the signals that matter.',
    heroSubtext:
      'Every situation has a story. Share yours through words, voice, images or video. Let intelligence turn your information into meaningful action.',
    reportCta: 'Report an Incident',
    howItWorksCta: 'Explore How It Works',
    welcomeKicker: 'YOUR INTELLIGENCE COMPANION',
    welcomeHeadline: "How can we help you make sense of what's happening?",
    welcomeDesc:
      "Share what you're experiencing. We'll help organize the information and identify meaningful next steps.",
    analyzeCta: 'Analyze with SANKET',
  },
  mr: {
    tagline: 'प्रत्येक आवाज महत्त्वाचा. प्रत्येक भाषा मोलाची.',
    heroHeadline: 'महत्त्वाच्या संकेतांचे अचूक आकलन.',
    heroSubtext:
      'प्रत्येक परिस्थितीला एक संदर्भ असतो. शब्द, आवाज, छायाचित्रे किंवा व्हिडिओद्वारे माहिती शेअर करा आणि योग्य पुढील पावले ओळखा.',
    reportCta: 'घटना नोंदवा',
    howItWorksCta: 'कार्यपद्धती पहा',
    welcomeKicker: 'तुमचा बुद्धिमत्ता सहाय्यक',
    welcomeHeadline: 'सध्याच्या परिस्थितीचा अर्थ लावण्यासाठी आम्ही कशी मदत करू?',
    welcomeDesc:
      'तुम्ही अनुभवत असलेली परिस्थिती शेअर करा. आम्ही माहिती व्यवस्थित करून योग्य पुढील पावले सुचवू.',
    analyzeCta: 'SANKET सह विश्लेषण करा',
  },
  hi: {
    tagline: 'हर आवाज़ मायने रखती है. हर भाषा ज़रूरी है.',
    heroHeadline: 'महत्वपूर्ण संकेतों को सही रूप से समझें.',
    heroSubtext:
      'हर स्थिति की अपनी कहानी होती है. शब्दों, आवाज़, तस्वीरों या वीडियो के माध्यम से जानकारी साझा करें और सार्थक कार्रवाई की दिशा पाएं.',
    reportCta: 'घटना की रिपोर्ट करें',
    howItWorksCta: 'कार्यप्रणाली देखें',
    welcomeKicker: 'आपका इंटेलिजेंस साथी',
    welcomeHeadline: 'जो हो रहा है उसे समझने में हम आपकी कैसे मदद कर सकते हैं?',
    welcomeDesc:
      'आप जो अनुभव कर रहे हैं उसे साझा करें. हम जानकारी को व्यवस्थित करके आगे के सही कदम पहचानने में मदद करेंगे.',
    analyzeCta: 'SANKET से विश्लेषण करें',
  },
  ta: {
    tagline: 'ஒவ்வொரு குரலும் முக்கியம். ஒவ்வொரு மொழியும் மதிப்புமிக்கது.',
    heroHeadline: 'முக்கியமான சமிக்ஞைகளைத் தெளிவாகப் புரிந்துகொள்ளுங்கள்.',
    heroSubtext:
      'ஒவ்வொரு சூழ்நிலைக்கும் ஒரு பின்னணி உண்டு. சொற்கள், குரல், படங்கள் அல்லது வீடியோ மூலம் பகிருங்கள்.',
    reportCta: 'சம்பவத்தைப் புகாரளிக்கவும்',
    howItWorksCta: 'எப்படி செயல்படுகிறது',
    welcomeKicker: 'உங்கள் நுண்ணறிவு துணை',
    welcomeHeadline: 'நடப்பதைப் புரிந்துகொள்ள நாங்கள் எவ்வாறு உதவ முடியும்?',
    welcomeDesc:
      'நீங்கள் எதிர்கொள்ளும் சூழ்நிலையைப் பகிருங்கள். தகவல்களை ஒழுங்குபடுத்தி அடுத்த கட்ட நடவடிக்கைகளை அடையாளம் காண்போம்.',
    analyzeCta: 'SANKET மூலம் பகுப்பாய்வு செய்',
  },
  bn: {
    tagline: 'প্রতিটি কণ্ঠস্বর গুরুত্বপূর্ণ। প্রতিটি ভাষার মূল্য আছে।',
    heroHeadline: 'গুরুত্বপূর্ণ সংকেতগুলো সঠিকভাবে বুঝুন।',
    heroSubtext:
      'প্রতিটি পরিস্থিতির নিজস্ব প্রেক্ষাপট আছে। কথা, কণ্ঠ, ছবি বা ভিডিওর মাধ্যমে তথ্য জানান।',
    reportCta: 'ঘটনা রিপোর্ট করুন',
    howItWorksCta: 'কিভাবে কাজ করে দেখুন',
    welcomeKicker: 'আপনার বুদ্ধিমত্তা সহায়ক',
    welcomeHeadline: 'যা ঘটছে তা বুঝতে আমরা কীভাবে সাহায্য করতে পারি?',
    welcomeDesc:
      'আপনি যা দেখছেন তা জানান। আমরা তথ্য গুছিয়ে পরবর্তী করণীয় চিহ্নিত করতে সাহায্য করব।',
    analyzeCta: 'SANKET দিয়ে বিশ্লেষণ করুন',
  },
  ur: {
    tagline: 'ہر آواز اہم ہے۔ ہر زبان کی قدر ہے۔',
    heroHeadline: 'اہم اشاروں کو واضح طور پر سمجھیں۔',
    heroSubtext:
      'ہر صورتحال کی اپنی ایک کہانی ہوتی ہے۔ الفاظ، آواز، تصاویر یا ویڈیو کے ذریعے معلومات شیئر کریں اور مؤثر رہنمائی حاصل کریں۔',
    reportCta: 'واقعہ درج کریں',
    howItWorksCta: 'طریقہ کار دیکھیں',
    welcomeKicker: 'آپ کا ذہین معاون',
    welcomeHeadline: 'جو کچھ ہو رہا ہے اسے سمجھنے میں ہم آپ کی کیا مدد کر سکتے ہیں؟',
    welcomeDesc:
      'اپنا مشاہدہ شیئر کریں۔ ہم معلومات کو منظم کر کے اگلے مناسب اقدامات کی نشاندہی کریں گے۔',
    analyzeCta: 'SANKET کے ساتھ تجزیہ کریں',
  },
  es: {
    tagline: 'Cada voz importa. Cada idioma cuenta.',
    heroHeadline: 'Comprender las señales que realmente importan.',
    heroSubtext:
      'Cada situación tiene contexto. Comparte lo que ocurre mediante texto, voz, imágenes o video para convertirlo en acción clara.',
    reportCta: 'Reportar un incidente',
    howItWorksCta: 'Cómo funciona',
    welcomeKicker: 'TU COMPAÑERO DE INTELIGENCIA',
    welcomeHeadline: '¿Cómo podemos ayudarte a entender lo que está ocurriendo?',
    welcomeDesc:
      'Comparte lo que estás presenciando. Organizaremos la información e identificaremos los próximos pasos.',
    analyzeCta: 'Analizar con SANKET',
  },
  ar: {
    tagline: 'كل صوت مهم. كل لغة لها قيمة.',
    heroHeadline: 'فهم الإشارات التي تصنع الفارق.',
    heroSubtext:
      'لكل موقف سياقه الخاص. شارك ما يحدث عبر النص أو الصوت أو الصور أو الفيديو لتحويل المعلومات إلى خطوات عملية.',
    reportCta: 'الإبلاغ عن حادث',
    howItWorksCta: 'كيف يعمل النظام',
    welcomeKicker: 'رفيقك الذكي للاستجابة',
    welcomeHeadline: 'كيف يمكننا مساعدتك في فهم ما يحدث الآن؟',
    welcomeDesc:
      'شارك ما تشهده الآن. سنساعدك في تنظيم المعلومات وتحديد الخطوات المناسبة التالية.',
    analyzeCta: 'تحليل عبر SANKET',
  },
};

export function getUiLabels(code: SupportedLanguage): UiCopySet {
  return UI_LABELS[code] ?? UI_LABELS.en;
}

export function getLanguageOption(code: SupportedLanguage): LanguageOption {
  return LANGUAGE_CATALOGUE.find((l) => l.code === code) ?? LANGUAGE_CATALOGUE[0];
}

export function isRtlLanguage(code: SupportedLanguage): boolean {
  return Boolean(getLanguageOption(code).rtl);
}

export function getCategoryLabel(category: IncidentCategory): string {
  return INCIDENT_CATEGORIES.find((c) => c.value === category)?.label ?? 'Community Incident';
}

export function normalizeDetectedCategory(raw: unknown): IncidentCategory | 'uncertain' {
  if (typeof raw !== 'string') return 'uncertain';
  const normalized = raw.trim().toLowerCase();
  if (
    normalized === 'flooding' ||
    normalized === 'infrastructure' ||
    normalized === 'utility' ||
    normalized === 'weather' ||
    normalized === 'medical' ||
    normalized === 'fire' ||
    normalized === 'other'
  ) {
    return normalized;
  }
  return 'uncertain';
}

interface CategoryRule {
  category: Exclude<IncidentCategory, 'other'>;
  strongPatterns: RegExp[];
  moderatePatterns: RegExp[];
}

const CATEGORY_CLASSIFICATION_RULES: CategoryRule[] = [
  {
    category: 'fire',
    strongPatterns: [
      /\b(fire|wildfire|blaze|flames|engulfed|burning building|short[- ]circuit fire|gas leak fire|cylinder blast|smoke billowing|thick smoke)\b/i,
      /(आग|अग्नि|धूर|धुआं|धुएँ|जल रहा|भड़की आग|स्फ़ोट)/,
    ],
    moderatePatterns: [
      /\b(smoke|sparks|charred|ash|burn|burnt|arson|extinguish)\b/i,
      /(चिंगारी|जळत|जाळ)/,
    ],
  },
  {
    category: 'medical',
    strongPatterns: [
      /\b(medical emergency|ambulance|unconscious|cardiac|heart attack|severe bleeding|bleeding heavily|injured person|casualt(y|ies)|vaccine storage|cold[- ]chain|primary health center|hospital emergency|patient critical)\b/i,
      /(रुग्ण|दवाखाना|स्वास्थ्य केंद्र|वैक्सीन|अस्पताल|एम्बुलेंस|बेहोश|गंभीर घायल|वैद्यकीय)/,
    ],
    moderatePatterns: [
      /\b(clinic|doctor|nurse|medicine|patient|fever|injury|injured|trauma|breathing difficulty|first aid)\b/i,
      /(औषध|उपचार|डॉक्टर|घायल|जखमी|बीमार)/,
    ],
  },
  {
    category: 'flooding',
    strongPatterns: [
      /\b(flood|floods|flooding|flooded|flood\s+water|waterlogging|waterlogged|standing water|stagnant water|drain overflow|overflowing drain|storm drain|knee[- ]deep\s+(?:flood\s+)?water|ankle[- ]deep\s+(?:flood\s+)?water|waist[- ]deep|submerged road|underpass flooded)\b/i,
      /(पाणी साचले|जलभराव|पानी भरा|बाढ़|पूर आला|तुंबले|नाल्याचे पाणी)/,
    ],
    moderatePatterns: [
      /\b(water level|drainage|sewer|puddle|inundat(ed|ion)|underpass water|rainwater)\b/i,
      /(पाणी|पानी|नाला|निचरा|जल स्तर)/,
    ],
  },
  {
    category: 'infrastructure',
    strongPatterns: [
      /\b(road accident|traffic accident|vehicle collision|head[- ]on collision|pile[- ]?up|overturned (truck|bus|car)|fallen tree|tree fell across|tree branch fell|bridge collapse|road collapse|sinkhole|road blocked|both lanes blocked|roadway obstruction|wall collapse)\b/i,
      /(रस्ता बंद|झाड पडले|अपघात|सड़क बंद|दुर्घटना|हादसा|पुल टूटा|गड्ढा)/,
    ],
    moderatePatterns: [
      /\b(accident|crash|collision|pothole|culvert|detour|barricade|traffic jam|blocked lane|cracked bridge|footpath)\b/i,
      /(ट्रैफिक|वाहतूक|रस्ता|सड़क|फांदी|झाड)/,
    ],
  },
  {
    category: 'utility',
    strongPatterns: [
      /\b(power outage|power cut|blackout|no electricity|electricity out|transformer sparking|live wire|downed wire|snapped cable|overhead line|feeder isolation|water supply cut|broken water main|gas leak)\b/i,
      /(वीज पुरवठा|वीज खंडित|बिजली नहीं|बिजली गुल|ट्रांसफॉर्मर|विद्युत तार|गैस रिसाव)/,
    ],
    moderatePatterns: [
      /\b(electricity|transformer|power pole|generator|voltage|blackout|outage|pipeline|substation)\b/i,
      /(वीज|बिजली|खंबा|खांब|जनरेटर|करंट)/,
    ],
  },
  {
    category: 'weather',
    strongPatterns: [
      /\b(cyclone|hailstorm|lightning strike|squall|gale wind|high wind gusts|tornado|heatwave|landslide warning|mudslide|severe storm)\b/i,
      /(चक्रीवादळ|चक्रवात|ओलावृष्टि|आंधी|तूफान|वादळ|भूस्खलन)/,
    ],
    moderatePatterns: [
      /\b(storm|heavy wind|gusts|gale|thunderstorm|hail|squally|heavy rainfall)\b/i,
      /(पाऊस|बारिश|वारा|हवा|कोसळ)/,
    ],
  },
];

export function classifyIncidentCategory(input: {
  text?: string;
  additionalNotes?: string;
  audioTranscript?: string;
  hasUnanalyzedMedia?: boolean;
}): CategoryDetectionResult {
  const combined = [input.text ?? '', input.additionalNotes ?? '', input.audioTranscript ?? '']
    .join(' ')
    .trim();

  if (!combined && !input.hasUnanalyzedMedia) {
    return {
      category: '',
      confidence: 'low',
      ambiguous: false,
      source: 'idle',
      reason: '',
    };
  }

  if (combined.length < 6 && !input.hasUnanalyzedMedia) {
    return {
      category: '',
      confidence: 'low',
      ambiguous: false,
      source: 'idle',
      reason: '',
    };
  }

  const scores = CATEGORY_CLASSIFICATION_RULES.map((rule) => {
    let score = 0;
    for (const pattern of rule.strongPatterns) {
      if (pattern.test(combined)) score += 2;
    }
    for (const pattern of rule.moderatePatterns) {
      if (pattern.test(combined)) score += 1;
    }
    return { category: rule.category, score };
  }).sort((a, b) => b.score - a.score);

  const top = scores[0];
  const runnerUp = scores[1];

  if (!top || top.score === 0) {
    return {
      category: '',
      confidence: 'low',
      ambiguous: combined.length >= 10 || Boolean(input.hasUnanalyzedMedia),
      source: 'heuristic',
      reason: 'Category unclear — please select manually.',
    };
  }

  // Avoid forcing a category on a weak tie (e.g., 1 moderate match in two different categories)
  if (top.score === 1 && runnerUp && runnerUp.score === 1) {
    return {
      category: '',
      confidence: 'low',
      ambiguous: true,
      source: 'heuristic',
      reason: 'Category unclear — please select manually.',
    };
  }

  if (top.score === 1) {
    // Single weak/ambiguous match — don't guess blindly
    return {
      category: '',
      confidence: 'low',
      ambiguous: true,
      source: 'heuristic',
      reason: 'Category unclear — please select manually.',
    };
  }

  const confidence: CategoryDetectionResult['confidence'] =
    top.score >= 3 || (runnerUp ? top.score - runnerUp.score >= 2 : true) ? 'high' : 'medium';

  return {
    category: top.category,
    confidence,
    ambiguous: false,
    source: 'heuristic',
    reason: 'AI Suggested Category',
  };
}

export function detectLanguageFromText(text: string): SupportedLanguage {
  const trimmed = text.trim();
  if (!trimmed) return 'en';

  if (/[\u0B80-\u0BFF]/.test(trimmed)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(trimmed)) return 'te';
  if (/[\u0C80-\u0CFF]/.test(trimmed)) return 'kn';
  if (/[\u0D00-\u0D7F]/.test(trimmed)) return 'ml';
  if (/[\u0A80-\u0AFF]/.test(trimmed)) return 'gu';
  if (/[\u0A00-\u0A7F]/.test(trimmed)) return 'pa';
  if (/[\u0B00-\u0B7F]/.test(trimmed)) return 'or';
  if (/[\u1C50-\u1C7F]/.test(trimmed)) return 'sat';
  if (/[\uABC0-\uABFF]/.test(trimmed)) return 'mni';
  if (/[\u0590-\u05FF]/.test(trimmed)) return 'he';
  if (/[\u0E00-\u0E7F]/.test(trimmed)) return 'th';
  if (/[\u3040-\u30FF]/.test(trimmed)) return 'ja';
  if (/[\uAC00-\uD7AF]/.test(trimmed)) return 'ko';
  if (/[\u4E00-\u9FFF]/.test(trimmed)) return 'zh';

  if (/[\u0980-\u09FF]/.test(trimmed)) {
    if (trimmed.includes('ৰ') || trimmed.includes('ৱ')) return 'as';
    return 'bn';
  }

  if (/[\u0600-\u06FF]/.test(trimmed)) {
    if (/[ٹڈڑںےھ]/.test(trimmed)) return 'ur';
    if (/[پچژگ]/.test(trimmed)) return 'fa';
    if (/[ سنڌڳٻ]/.test(trimmed) && /[ڳٻڄ]/.test(trimmed)) return 'sd';
    return 'ar';
  }

  if (/[\u0400-\u04FF]/.test(trimmed)) {
    if (/[іїєґ]/i.test(trimmed)) return 'uk';
    return 'ru';
  }

  if (/[\u0900-\u097F]/.test(trimmed)) {
    const marathiMarkers = [
      'आहे',
      'आहेत',
      'नाही',
      'पाणी',
      'रस्ता',
      'येथे',
      'झाले',
      'साचले',
      'मदत',
      'कृपया',
      'गाडी',
      'वीज',
      'झाड',
      'पडले',
    ];
    const marathiScore = marathiMarkers.filter((word) => trimmed.includes(word)).length;
    const hindiMarkers = ['है', 'हैं', 'नहीं', 'पानी', 'सड़क', 'यहाँ', 'हुआ', 'बिजली', 'गिर', 'कृपया'];
    const hindiScore = hindiMarkers.filter((word) => trimmed.includes(word)).length;
    if (trimmed.includes('छैन') || trimmed.includes('तपाईं')) return 'ne';
    return marathiScore >= hindiScore && marathiScore > 0 ? 'mr' : 'hi';
  }

  const lower = trimmed.toLowerCase();
  if (/[áéíóúñ¿¡]/.test(lower) || ['calle', 'agua', 'ayuda', 'lluvia', 'emergencia'].filter((w) => lower.includes(w)).length >= 2) {
    return 'es';
  }
  if (/[àâçéèêëîïôùûü]/.test(lower) && ['rue', 'eau', 'aide', 'route', 'urgence'].some((w) => lower.includes(w))) {
    return 'fr';
  }
  if (/[äöüß]/.test(lower) || ['straße', 'wasser', 'hilfe', 'sturm'].some((w) => lower.includes(w))) {
    return 'de';
  }

  return 'en';
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function generateIncidentId(sequenceNumber: number, date = new Date()): string {
  const year = date.getFullYear();
  return `SNK-${year}-${String(sequenceNumber).padStart(4, '0')}`;
}

export function validateComposerInput(payload: ComposerPayload): {
  valid: boolean;
  error?: string;
} {
  const hasText = payload.text.trim().length >= 5;
  const hasAudio = Boolean(payload.audio);
  const hasImages = payload.images.length > 0;
  const hasVideo = Boolean(payload.video);

  if (!hasText && !hasAudio && !hasImages && !hasVideo) {
    return {
      valid: false,
      error:
        'Please provide a brief description (at least 5 characters) or attach a voice recording, image, or video before analyzing.',
    };
  }
  return { valid: true };
}

export function filterReports(
  reports: IncidentAnalysis[],
  query: string,
  statusFilter: ReportStatus | 'All',
  categoryFilter: IncidentCategory | 'All',
): IncidentAnalysis[] {
  const normalized = query.trim().toLowerCase();
  return reports.filter((report) => {
    if (statusFilter !== 'All' && report.status !== statusFilter) {
      return false;
    }
    if (categoryFilter !== 'All' && report.category !== categoryFilter) {
      return false;
    }
    if (!normalized) return true;
    const haystack = [
      report.id,
      report.title,
      report.location,
      getCategoryLabel(report.category),
      report.englishResult.summary,
      report.userLanguageResult.summary,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function filterAlerts(
  alerts: OfficialAlert[],
  query: string,
  severityFilter: OfficialAlert['severity'] | 'All',
): OfficialAlert[] {
  const normalized = query.trim().toLowerCase();
  return alerts.filter((alert) => {
    if (severityFilter !== 'All' && alert.severity !== severityFilter) {
      return false;
    }
    if (!normalized) return true;
    const haystack = [
      alert.title,
      alert.location,
      alert.source,
      alert.category,
      alert.summary,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

function buildLocalizedSimulation(
  lang: SupportedLanguage,
  category: IncidentCategory,
  location: string,
  evidenceSummary: string,
  originalText: string,
): LocalizedAnalysisContent {
  const categoryLabel = getCategoryLabel(category);
  const loc = location.trim() || 'User-provided neighborhood';
  const langOption = getLanguageOption(lang);

  const translations: Record<
    string,
    {
      summaryPrefix: string;
      incidentByCat: Record<IncidentCategory, string>;
      riskByCat: Record<IncidentCategory, string>;
      assessment: string;
      actions: Array<{ priority: 'Immediate' | 'Precaution' | 'Follow-up'; title: string; detail: string }>;
    }
  > = {
    en: {
      summaryPrefix: 'Preliminary multimodal synthesis based on submitted evidence',
      incidentByCat: {
        flooding: 'Localized Street Waterlogging & Drainage Overflow',
        infrastructure: 'Roadway Obstruction & Access Disruption',
        utility: 'Electrical & Essential Utility Service Disruption',
        weather: 'Severe Weather Impact & Wind Hazard',
        medical: 'Community Medical & Cold-Chain Support Need',
        fire: 'Localized Smoke / Fire Hazard Report',
        other: 'Community Safety & Civic Incident',
      },
      riskByCat: {
        flooding: 'Rising surface water, hidden open drains, and electrical contact risk',
        infrastructure: 'Blocked emergency vehicle access and structural instability',
        utility: 'Live downed lines, backup power exhaustion, or service outage',
        weather: 'Fallen debris, low visibility, and sudden gust hazards',
        medical: 'Delayed care access or temperature-sensitive supply risk',
        fire: 'Smoke inhalation and rapid spread near nearby structures',
        other: 'Unconfirmed local safety hazard requiring municipal review',
      },
      assessment: 'Preliminary assessment generated — requires local authority verification',
      actions: [
        {
          priority: 'Immediate',
          title: 'Keep safe distance from active hazards',
          detail: 'Avoid standing water near power poles, unstable structures, or active traffic lanes.',
        },
        {
          priority: 'Precaution',
          title: 'Alert nearby households and vulnerable neighbors',
          detail: 'Share clear route warnings with elderly residents and commuters using the same road.',
        },
        {
          priority: 'Follow-up',
          title: 'Forward structured summary to local helpline',
          detail: 'Use the downloaded report with location notes when contacting municipal emergency dispatch.',
        },
      ],
    },
    mr: {
      summaryPrefix: 'सादर केलेल्या पुराव्यांवर आधारित प्राथमिक बहु-माध्यम सारांश',
      incidentByCat: {
        flooding: 'रस्त्यावर पाणी साचणे आणि निचरा प्रणालीवर ताण',
        infrastructure: 'रस्ता अडथळा आणि वाहतूक विस्कळीत होण्याची शक्यता',
        utility: 'वीज पुरवठा खंडित आणि उपयुक्तता सेवा अडचण',
        weather: 'तीव्र हवामान आणि जोरदार वाऱ्यामुळे धोका',
        medical: 'वैद्यकीय मदत आणि औषध साठवणूक सुरक्षिततेची गरज',
        fire: 'स्थानिक धूर किंवा आगीचा संभाव्य धोका',
        other: 'नागरी सुरक्षितता आणि स्थानिक मदत नोंद',
      },
      riskByCat: {
        flooding: 'साचलेले पाणी, उघड्या गटारांचा धोका आणि विद्युत खांबांजवळ शॉकचा धोका',
        infrastructure: 'आपत्कालीन वाहनांचा मार्ग बंद होणे आणि झाड किंवा खांब कोसळण्याचा धोका',
        utility: 'तुटलेल्या तारा, वीज खंडित होणे आणि जीवनावश्यक सेवांवर परिणाम',
        weather: 'फांद्या कोसळणे आणि कमी दृश्यमानतेमुळे अपघाताची शक्यता',
        medical: 'वेळेवर उपचार मिळण्यास विलंब किंवा शीत साखळी खंडित होणे',
        fire: 'धुराचा त्रास आणि जवळच्या घरांपर्यंत पसरण्याचा धोका',
        other: 'स्थानिक प्रशासनाच्या पडताळणीची आवश्यकता असलेला संभाव्य धोका',
      },
      assessment: 'प्राथमिक विश्लेषण तयार — स्थानिक प्रशासनाकडून पडताळणी आवश्यक',
      actions: [
        {
          priority: 'Immediate',
          title: 'विद्युत खांब आणि साचलेल्या पाण्यापासून सुरक्षित अंतर ठेवा',
          detail: 'पाण्यात उतरणे टाळा आणि खाली पडलेल्या तारांपासून किमान १० मीटर दूर राहा.',
        },
        {
          priority: 'Precaution',
          title: 'परिसरातील रहिवाशांना सावध करा',
          detail: 'ज्येष्ठ नागरिक, मुले आणि वाहनचालकांना पर्यायी सुरक्षित मार्ग वापरण्याची माहिती द्या.',
        },
        {
          priority: 'Follow-up',
          title: 'महानगरपालिका नियंत्रण कक्षाला हा अहवाल पाठवा',
          detail: 'स्थान आणि वेळेसह हा व्यवस्थित अहवाल स्थानिक आपत्ती व्यवस्थापन विभागाला शेअर करा.',
        },
      ],
    },
    hi: {
      summaryPrefix: 'प्रस्तुत साक्ष्यों के आधार पर प्रारंभिक मल्टीमॉडल विश्लेषण',
      incidentByCat: {
        flooding: 'सड़क पर जलभराव और जल निकासी बाधा',
        infrastructure: 'सड़क अवरोध और यातायात बाधा',
        utility: 'बिजली और आवश्यक सेवा बाधित होने की सूचना',
        weather: 'खराब मौसम और तेज़ हवा का जोखिम',
        medical: 'चिकित्सा सहायता एवं कोल्ड-चेन सुरक्षा आवश्यकता',
        fire: 'स्थानीय धुआँ या आग का संभावित खतरा',
        other: 'सामुदायिक सुरक्षा एवं नागरिक घटना',
      },
      riskByCat: {
        flooding: 'गहरे पानी में खुले नाले और बिजली के खंभों से करंट का खतरा',
        infrastructure: 'आपातकालीन वाहनों का मार्ग बाधित होना',
        utility: 'लटकते या टूटे बिजली के तार और अंधेरा',
        weather: 'पेड़ की शाखाएँ गिरने और कम दृश्यता का जोखिम',
        medical: 'आपातकालीन देखभाल में देरी का जोखिम',
        fire: 'धुएं से सांस की तकलीफ और फैलाव का खतरा',
        other: 'प्रशासनिक सत्यापन की आवश्यकता वाला स्थानीय जोखिम',
      },
      assessment: 'प्रारंभिक आकलन तैयार — आधिकारिक सत्यापन आवश्यक',
      actions: [
        {
          priority: 'Immediate',
          title: 'खतरनाक क्षेत्र और बिजली के तारों से दूर रहें',
          detail: 'जलभराव या गिरे हुए पेड़ों के पास जाने से बचें.',
        },
        {
          priority: 'Precaution',
          title: 'आसपास के पड़ोसियों को सतर्क करें',
          detail: 'यात्रियों और बुजुर्ग निवासियों को वैकल्पिक सुरक्षित मार्ग बताएं.',
        },
        {
          priority: 'Follow-up',
          title: 'स्थानीय नगर निगम हेल्पलाइन पर रिपोर्ट साझा करें',
          detail: 'डाउनलोड की गई रिपोर्ट और स्थान विवरण सहायता केंद्र को भेजें.',
        },
      ],
    },
    ur: {
      summaryPrefix: 'پیش کردہ شواہد کی بنیاد پر ابتدائی تجزیہ',
      incidentByCat: {
        flooding: 'سڑک پر پانی جمع ہونا اور نکاسی کا مسئلہ',
        infrastructure: 'راستے کی رکاوٹ اور آمدورفت میں خلل',
        utility: 'بجلی اور ضروری خدمات کی معطلی',
        weather: 'شدید موسم اور تیز ہوا کا خطرہ',
        medical: 'طبی امداد اور کولڈ چین کی ضرورت',
        fire: 'دھوئیں یا آگ لگنے کی مقامی اطلاع',
        other: 'کمیونٹی حفاظت کا واقعہ',
      },
      riskByCat: {
        flooding: 'کھلے نالے اور بجلی کے کھمبوں کے قریب کرنٹ کا خطرہ',
        infrastructure: 'ہنگامی گاڑیوں کے راستے کی بندش',
        utility: 'گرے ہوئے تار اور بجلی کی بندش',
        weather: 'شاخیں گرنے اور کم حدِ نگاہ کا خطرہ',
        medical: 'فوری طبی امداد میں تاخیر کا اندیشہ',
        fire: 'دھوئیں اور آگ پھیلنے کا خطرہ',
        other: 'مقامی انتظامیہ کی تصدیق درکار ہے',
      },
      assessment: 'ابتدائی تجزیہ تیار — مقامی حکام کی تصدیق درکار ہے',
      actions: [
        {
          priority: 'Immediate',
          title: 'متاثرہ حصے اور بجلی کے کھمبوں سے محفوظ فاصلہ رکھیں',
          detail: 'جمع شدہ پانی میں داخل ہونے سے گریز کریں۔',
        },
        {
          priority: 'Precaution',
          title: 'قریبی رہائشیوں کو مطلع کریں',
          detail: 'بزرگوں اور مسافروں کو متبادل محفوظ راستے کی اطلاع دیں۔',
        },
        {
          priority: 'Follow-up',
          title: 'مقامی ایمرجنسی ہیلپ لائن کو رپورٹ ارسال کریں',
          detail: 'مقام کی تفصیل کے ساتھ یہ خلاصہ متعلقہ ادارے کو بھیجیں۔',
        },
      ],
    },
    ar: {
      summaryPrefix: 'ملخص أولي متعدد الوسائط استناداً إلى الأدلة المقدمة',
      incidentByCat: {
        flooding: 'تجمع مياه في الطريق وانسداد التصريف',
        infrastructure: 'عائق في الطريق وتعطل الحركة',
        utility: 'انقطاع الكهرباء أو الخدمات الأساسية',
        weather: 'تأثيرات طقس شديد ورياح قوية',
        medical: 'حاجة لدعم طبي أو حماية الإمدادات الحساسة',
        fire: 'بلاغ عن دخان أو خطر حريق محلي',
        other: 'حادث سلامة مجتمعي',
      },
      riskByCat: {
        flooding: 'مخاطر فتحات التصريف المغطاة بالمياه والتماس الكهربائي',
        infrastructure: 'تعطل وصول مركبات الطوارئ',
        utility: 'أسلاك كهرباء مكشوفة أو انقطاع التغذية',
        weather: 'سقوط أغصان وضعف الرؤية',
        medical: 'تأخر الوصول إلى الرعاية الطبية',
        fire: 'استنشاق الدخان وانتشار النيران',
        other: 'يتطلب التحقق من الجهات المختصة',
      },
      assessment: 'تقييم أولي — يتطلب التحقق من الجهات المحلية',
      actions: [
        {
          priority: 'Immediate',
          title: 'حافظ على مسافة آمنة من موقع الخطر',
          detail: 'تجنب المرور في المياه المتجمعة قرب الأعمدة الكهربائية.',
        },
        {
          priority: 'Precaution',
          title: 'نبه السكان والمارة في المنطقة',
          detail: 'شارك المسارات البديلة الآمنة مع كبار السن والسائقين.',
        },
        {
          priority: 'Follow-up',
          title: 'أرسل التقرير المنظم إلى مركز الطوارئ المحلي',
          detail: 'استخدم نسخة التقرير المحفوظة مع تفاصيل الموقع.',
        },
      ],
    },
  };

  const t = translations[lang] ?? {
    ...translations.en,
    summaryPrefix: `Preliminary multimodal synthesis (${langOption.nativeName} · ${langOption.englishName}) — prototype demonstration`,
    assessment: `${translations.en.assessment} (${langOption.englishName} output connects live with Gemini backend)`,
  };

  const snippet = originalText.trim()
    ? ` "${originalText.trim().slice(0, 120)}${originalText.trim().length > 120 ? '…' : ''}"`
    : '';

  const summary =
    lang === 'en' || !translations[lang]
      ? `${t.summaryPrefix} for ${loc} (${categoryLabel}).${snippet} SANKET organized the submitted inputs into structured risk signals and safety guidance below.`
      : `${t.summaryPrefix} — ${loc} (${t.incidentByCat[category]}).${snippet}`;

  const voiceNoteScript = `${t.incidentByCat[category]}. ${loc}. ${t.actions[0].title}: ${t.actions[0].detail}`;

  return {
    languageCode: lang,
    languageLabel:
      langOption.nativeName === langOption.englishName
        ? langOption.nativeName
        : `${langOption.nativeName} (${langOption.englishName})`,
    summary,
    structuredFields: {
      incident: t.incidentByCat[category],
      location: loc,
      evidenceSummary,
      reportedRisk: t.riskByCat[category],
      assessment: t.assessment,
      urgency: category === 'fire' || category === 'medical' ? 'Critical' : 'Caution',
    },
    recommendedActions: t.actions,
    voiceNoteScript,
  };
}

export function buildSimulatedAnalysis(
  payload: ComposerPayload,
  sequenceNumber: number,
  matchingAlerts: OfficialAlert[] = [],
): IncidentAnalysis {
  const detectedLang = payload.autoDetectLanguage
    ? detectLanguageFromText(payload.text || payload.audio?.sampleTranscriptHint || '')
    : payload.preferredLanguage;

  const targetUserLang =
    payload.preferredLanguage === 'en' && detectedLang !== 'en'
      ? detectedLang
      : payload.preferredLanguage;

  const locationLabel = payload.location.trim() || 'Location not specified';
  const evidenceParts: string[] = [];
  if (payload.text.trim()) evidenceParts.push('Text description');
  if (payload.audio) evidenceParts.push(`Voice audio (${formatDuration(payload.audio.durationSec)})`);
  if (payload.images.length > 0) {
    evidenceParts.push(`${payload.images.length} image${payload.images.length > 1 ? 's' : ''}`);
  }
  if (payload.video) evidenceParts.push(`Video clip (${formatDuration(payload.video.durationSec)})`);
  const evidenceSummary = evidenceParts.join(' · ') || 'Text note';

  const userLanguageResult = buildLocalizedSimulation(
    targetUserLang,
    payload.category,
    locationLabel,
    evidenceSummary,
    payload.text,
  );
  const englishResult = buildLocalizedSimulation(
    'en',
    payload.category,
    locationLabel,
    evidenceSummary,
    payload.text,
  );

  const corroboratedAlert = matchingAlerts.find((alert) => {
    const locTokens = locationLabel.toLowerCase().split(/[\s,]+/).filter((w) => w.length > 3);
    return locTokens.some((tok) => alert.location.toLowerCase().includes(tok));
  });

  const verification: VerificationItem[] = [
    {
      id: 'ver-direct',
      claim: `Reporter-supplied evidence (${evidenceSummary})`,
      state: 'Verified',
      basis: 'Direct Evidence',
      detail:
        'Received directly from the submitter in this session. Attachments and timestamps are preserved unmodified.',
    },
    {
      id: 'ver-corrob',
      claim: corroboratedAlert
        ? `Regional context matches demonstration advisory: ${corroboratedAlert.title}`
        : 'Regional bulletin cross-check',
      state: corroboratedAlert ? 'Corroborated' : 'Unverified',
      basis: 'Official Source',
      detail: corroboratedAlert
        ? `Location and hazard category align with demonstration bulletin ${corroboratedAlert.bulletinCode} from ${corroboratedAlert.source}.`
        : 'No matching official demonstration advisory found for the exact location string; requires municipal confirmation.',
      sourceName: corroboratedAlert?.source,
    },
    {
      id: 'ver-inference',
      claim: `AI-inferred risk classification: ${englishResult.structuredFields.reportedRisk}`,
      state: 'Unverified',
      basis: 'AI Inference',
      detail:
        'Generated automatically from unstructured inputs in prototype simulation mode. AI observations are advisory and not independently verified facts.',
    },
  ];

  const imageObservations = payload.images.map((img, index) => ({
    filename: img.name,
    previewUrl: img.url,
    timestamp: `Frame ${index + 1} · Submitted image`,
    observation:
      payload.category === 'flooding'
        ? 'Simulated visual observation: Standing surface water visible across road surface; curb visibility reduced.'
        : payload.category === 'infrastructure'
          ? 'Simulated visual observation: Physical obstruction visible along road corridor affecting normal passage.'
          : 'Simulated visual observation: Scene imagery attached as direct visual context for responder review.',
  }));

  const extractedSignals = [
    `Category: ${getCategoryLabel(payload.category)}`,
    `Primary Language Detected: ${getLanguageOption(detectedLang).englishName}`,
    `Location Context: ${locationLabel}`,
    ...(payload.additionalNotes.trim()
      ? [`Reporter Note: ${payload.additionalNotes.trim()}`]
      : []),
  ];

  return {
    id: generateIncidentId(sequenceNumber),
    title: englishResult.structuredFields.incident,
    category: payload.category,
    createdAt: new Date().toISOString(),
    location: locationLabel,
    coordinates: payload.coordinates,
    detectedLanguage: detectedLang,
    preferredLanguage: targetUserLang,
    status: corroboratedAlert ? 'Analysis Complete' : 'Verification Pending',
    analysisMode: 'simulated',
    userInputs: {
      text: payload.text,
      additionalNotes: payload.additionalNotes,
      hasVoice: Boolean(payload.audio),
      voiceDurationSec: payload.audio?.durationSec,
      images: payload.images.map((img) => ({ name: img.name, url: img.url })),
      video: payload.video
        ? {
            name: payload.video.name,
            url: payload.video.url,
            durationSec: payload.video.durationSec,
          }
        : undefined,
    },
    evidence: {
      voiceTranscript: payload.audio
        ? {
            original:
              payload.audio.sampleTranscriptHint ||
              payload.text ||
              'Recorded audio clip submitted (prototype mode: live audio transcription activates when Gemini backend is connected).',
            english:
              payload.audio.sampleTranscriptEnglish ||
              (detectedLang === 'en' && payload.text.trim()
                ? payload.text
                : `Voice note submitted in ${getLanguageOption(detectedLang).englishName} (${formatDuration(payload.audio.durationSec)}). Live speech translation activates when connected to the Gemini backend.`),
            durationSec: payload.audio.durationSec,
            languageDetected: getLanguageOption(detectedLang).englishName,
          }
        : undefined,
      imageObservations,
      videoObservations: payload.video
        ? {
            filename: payload.video.name,
            previewUrl: payload.video.url,
            durationSec: payload.video.durationSec,
            observation:
              'Simulated video observation: Submitted video clip preserved with duration metadata; frame-by-frame hazard extraction activates with Gemini multimodal backend.',
            keyMoments: [
              `00:00 — Clip begins (${payload.video.source === 'recorded' ? 'camera capture' : 'uploaded file'})`,
              `${formatDuration(Math.max(1, Math.floor(payload.video.durationSec / 2)))} — Primary scene context`,
            ],
          }
        : undefined,
      extractedSignals,
    },
    verification,
    userLanguageResult,
    englishResult,
  };
}

export function formatPlainTextReport(
  analysis: IncidentAnalysis,
  tab: 'user' | 'english',
): string {
  const localized = tab === 'english' ? analysis.englishResult : analysis.userLanguageResult;
  const lines = [
    `SANKET INCIDENT REPORT (${analysis.id})`,
    `Mode: ${analysis.analysisMode === 'gemini' ? 'Gemini Multimodal Analysis' : 'Prototype Simulation (Demo)'}`,
    `Language: ${localized.languageLabel}`,
    `Category: ${getCategoryLabel(analysis.category)}`,
    `Location: ${analysis.location}`,
    `Reported At: ${new Date(analysis.createdAt).toLocaleString()}`,
    '',
    'SUMMARY',
    localized.summary,
    '',
    'STRUCTURED INFORMATION',
    `Incident: ${localized.structuredFields.incident}`,
    `Location: ${localized.structuredFields.location}`,
    `Evidence: ${localized.structuredFields.evidenceSummary}`,
    `Reported Risk: ${localized.structuredFields.reportedRisk}`,
    `Assessment: ${localized.structuredFields.assessment}`,
    '',
    'INFORMATION VERIFICATION',
    ...analysis.verification.map(
      (v) => `- [${v.state}] (${v.basis}) ${v.claim}: ${v.detail}`,
    ),
    '',
    'RECOMMENDED ACTIONS',
    ...localized.recommendedActions.map(
      (a, idx) => `${idx + 1}. [${a.priority}] ${a.title} — ${a.detail}`,
    ),
  ];
  return lines.join('\n');
}
