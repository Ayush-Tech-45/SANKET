import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSimulatedAnalysis,
  detectLanguageFromText,
  filterAlerts,
  filterReports,
  formatDuration,
  formatPlainTextReport,
  generateIncidentId,
  getLanguageOption,
  isRtlLanguage,
  validateComposerInput,
} from './incidentLogic';
import { LANGUAGE_CATALOGUE, filterLanguageCatalogue } from '../data/languages';
import { INITIAL_ALERTS, INITIAL_REPORTS } from '../data/seedData';

test('language catalogue covers all requested Indian and International languages with honest capability separation', () => {
  const indian = LANGUAGE_CATALOGUE.filter((l) => l.regionGroup === 'Indian');
  const intl = LANGUAGE_CATALOGUE.filter((l) => l.regionGroup === 'International');
  assert.equal(indian.length, 23);
  assert.equal(intl.length, 20);

  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('ur'), true);
  assert.equal(isRtlLanguage('mr'), false);

  // Check conservative model-verified voice/video separation
  const santali = getLanguageOption('sat');
  assert.equal(santali.supportTier.text, true);
  assert.equal(santali.supportTier.speechToTextVerified, false);
  assert.equal(santali.supportTier.videoSpeechVerified, false);

  const searchResults = filterLanguageCatalogue('मराठी');
  assert.equal(searchResults[0]?.code, 'mr');
});

test('detectLanguageFromText distinguishes Indian and International scripts', () => {
  assert.equal(
    detectLanguageFromText('रस्त्यावर खूप पाणी साचले आहे, कृपया मदत करा.'),
    'mr',
  );
  assert.equal(
    detectLanguageFromText('सड़क पर बहुत पानी भरा है और बिजली नहीं है।'),
    'hi',
  );
  assert.equal(detectLanguageFromText('தெருவில் நீர் தேங்கியுள்ளது உதவி தேவை'), 'ta');
  assert.equal(detectLanguageFromText('سڑک پر پانی جمع ہے مدد کریں'), 'ur');
  assert.equal(detectLanguageFromText('道路が冠水しています。助けが必要です。'), 'ja');
  assert.equal(detectLanguageFromText('Hay mucha agua en la calle y necesitamos ayuda.'), 'es');
  assert.equal(detectLanguageFromText('Storm drain overflowing near 4th cross road.'), 'en');
});

test('validateComposerInput rejects completely empty reports and accepts text or media', () => {
  const empty = validateComposerInput({
    text: '   ',
    additionalNotes: '',
    location: '',
    category: 'flooding',
    preferredLanguage: 'en',
    autoDetectLanguage: true,
    images: [],
    audio: null,
    video: null,
  });
  assert.equal(empty.valid, false);

  const validWithText = validateComposerInput({
    text: 'Water rising rapidly near bridge.',
    additionalNotes: '',
    location: 'Pune',
    category: 'flooding',
    preferredLanguage: 'mr',
    autoDetectLanguage: true,
    images: [],
    audio: null,
    video: null,
  });
  assert.equal(validWithText.valid, true);
});

test('buildSimulatedAnalysis produces dual-language results and never marks AI inference as Verified', () => {
  const analysis = buildSimulatedAnalysis(
    {
      text: 'आमच्या भागात रस्त्यावर गुडघाभर पाणी साचले आहे.',
      additionalNotes: 'Near bus depot',
      location: 'Kothrud, Pune',
      category: 'flooding',
      preferredLanguage: 'mr',
      autoDetectLanguage: true,
      images: [
        {
          id: 'img-1',
          name: 'street.jpg',
          sizeBytes: 120400,
          url: '/src/assets/images/sample_flooding_street_1796358165336.jpg',
          mimeType: 'image/jpeg',
        },
      ],
      audio: null,
      video: null,
    },
    501,
    INITIAL_ALERTS,
  );

  assert.equal(analysis.id, generateIncidentId(501));
  assert.equal(analysis.detectedLanguage, 'mr');
  assert.equal(analysis.userLanguageResult.languageCode, 'mr');
  assert.equal(analysis.englishResult.languageCode, 'en');

  const aiInferenceItem = analysis.verification.find((v) => v.basis === 'AI Inference');
  assert.ok(aiInferenceItem);
  assert.notEqual(aiInferenceItem.state, 'Verified');

  const plain = formatPlainTextReport(analysis, 'english');
  assert.ok(plain.includes(analysis.id));
  assert.ok(plain.includes('RECOMMENDED ACTIONS'));
});

test('filterReports and filterAlerts match search query and status/severity filters', () => {
  const floodingOnly = filterReports(INITIAL_REPORTS, '', 'All', 'flooding');
  assert.ok(floodingOnly.length >= 1);
  assert.ok(floodingOnly.every((r) => r.category === 'flooding'));

  const criticalAlerts = filterAlerts(INITIAL_ALERTS, '', 'Critical');
  assert.ok(criticalAlerts.length >= 1);
  assert.ok(criticalAlerts.every((a) => a.severity === 'Critical'));

  assert.equal(formatDuration(84), '01:24');
});
