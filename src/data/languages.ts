import type { LanguageOption } from '../types/sanket';

/**
 * Extensible, data-driven language catalogue for SANKET.
 *
 * Language availability is modeled separately from model-verified voice/video ASR:
 * - `supportTier.text`: Text understanding, structuring, and translation guidance.
 * - `supportTier.speechToTextVerified`: Conservative flag for languages with strong
 *   multimodal speech transcription coverage.
 * - `supportTier.videoSpeechVerified`: Conservative flag for languages with reliable
 *   spoken-audio extraction from video clips.
 */
export const LANGUAGE_CATALOGUE: LanguageOption[] = [
  // Indian Languages (23)
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    regionGroup: 'Indian',
    speechCode: 'en-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    regionGroup: 'Indian',
    speechCode: 'hi-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    regionGroup: 'Indian',
    speechCode: 'mr-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    regionGroup: 'Indian',
    speechCode: 'bn-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    regionGroup: 'Indian',
    speechCode: 'ta-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    regionGroup: 'Indian',
    speechCode: 'te-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'gu',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    regionGroup: 'Indian',
    speechCode: 'gu-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    regionGroup: 'Indian',
    speechCode: 'kn-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'ml',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    regionGroup: 'Indian',
    speechCode: 'ml-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'or',
    nativeName: 'ଓଡ଼ିଆ',
    englishName: 'Odia',
    regionGroup: 'Indian',
    speechCode: 'or-IN',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'pa',
    nativeName: 'ਪੰਜਾਬੀ',
    englishName: 'Punjabi',
    regionGroup: 'Indian',
    speechCode: 'pa-IN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'as',
    nativeName: 'অসমীয়া',
    englishName: 'Assamese',
    regionGroup: 'Indian',
    speechCode: 'as-IN',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    regionGroup: 'Indian',
    speechCode: 'ur-IN',
    rtl: true,
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: true,
    },
  },
  {
    code: 'ne',
    nativeName: 'नेपाली',
    englishName: 'Nepali',
    regionGroup: 'Indian',
    speechCode: 'ne-NP',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'kok',
    nativeName: 'कोंकणी',
    englishName: 'Konkani',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'mai',
    nativeName: 'मैथिली',
    englishName: 'Maithili',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'ks',
    nativeName: 'कॉशुर / کٲشُر',
    englishName: 'Kashmiri',
    regionGroup: 'Indian',
    rtl: true,
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'sd',
    nativeName: 'سنڌي',
    englishName: 'Sindhi',
    regionGroup: 'Indian',
    rtl: true,
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'mni',
    nativeName: 'মৈতৈলোন্',
    englishName: 'Manipuri',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'sa',
    nativeName: 'संस्कृतम्',
    englishName: 'Sanskrit',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'sat',
    nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ',
    englishName: 'Santali',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'brx',
    nativeName: 'बरʼ',
    englishName: 'Bodo',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'doi',
    nativeName: 'डोगरी',
    englishName: 'Dogri',
    regionGroup: 'Indian',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },

  // International Languages (20)
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    regionGroup: 'International',
    speechCode: 'ar-SA',
    rtl: true,
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'zh',
    nativeName: '中文',
    englishName: 'Chinese',
    regionGroup: 'International',
    speechCode: 'zh-CN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    regionGroup: 'International',
    speechCode: 'fr-FR',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    regionGroup: 'International',
    speechCode: 'de-DE',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    regionGroup: 'International',
    speechCode: 'ja-JP',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    regionGroup: 'International',
    speechCode: 'ko-KR',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    regionGroup: 'International',
    speechCode: 'pt-BR',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    regionGroup: 'International',
    speechCode: 'ru-RU',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    regionGroup: 'International',
    speechCode: 'es-ES',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: true,
    },
  },
  {
    code: 'it',
    nativeName: 'Italiano',
    englishName: 'Italian',
    regionGroup: 'International',
    speechCode: 'it-IT',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: true,
      uiLocalized: false,
    },
  },
  {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    regionGroup: 'International',
    speechCode: 'id-ID',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'th',
    nativeName: 'ไทย',
    englishName: 'Thai',
    regionGroup: 'International',
    speechCode: 'th-TH',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'vi',
    nativeName: 'Tiếng Việt',
    englishName: 'Vietnamese',
    regionGroup: 'International',
    speechCode: 'vi-VN',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    regionGroup: 'International',
    speechCode: 'tr-TR',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'sw',
    nativeName: 'Kiswahili',
    englishName: 'Swahili',
    regionGroup: 'International',
    speechCode: 'sw-KE',
    supportTier: {
      text: true,
      speechToTextVerified: false,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'nl',
    nativeName: 'Nederlands',
    englishName: 'Dutch',
    regionGroup: 'International',
    speechCode: 'nl-NL',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'pl',
    nativeName: 'Polski',
    englishName: 'Polish',
    regionGroup: 'International',
    speechCode: 'pl-PL',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'uk',
    nativeName: 'Українська',
    englishName: 'Ukrainian',
    regionGroup: 'International',
    speechCode: 'uk-UA',
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'fa',
    nativeName: 'فارسی',
    englishName: 'Persian',
    regionGroup: 'International',
    speechCode: 'fa-IR',
    rtl: true,
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
  {
    code: 'he',
    nativeName: 'עברית',
    englishName: 'Hebrew',
    regionGroup: 'International',
    speechCode: 'he-IL',
    rtl: true,
    supportTier: {
      text: true,
      speechToTextVerified: true,
      videoSpeechVerified: false,
      uiLocalized: false,
    },
  },
];

export function filterLanguageCatalogue(
  query: string,
  groupFilter: 'All' | 'Indian' | 'International' = 'All',
): LanguageOption[] {
  const q = query.trim().toLowerCase();
  return LANGUAGE_CATALOGUE.filter((lang) => {
    if (groupFilter !== 'All' && lang.regionGroup !== groupFilter) {
      return false;
    }
    if (!q) return true;
    return (
      lang.englishName.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });
}
