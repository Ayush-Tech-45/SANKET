import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSimulatedAnalysis,
  classifyIncidentCategory,
  detectLanguageFromText,
  filterAlerts,
  filterReports,
  formatDuration,
  formatPlainTextReport,
  generateIncidentId,
  getLanguageOption,
  getUiLabels,
  getCategoryLabel,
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


function makePayload(overrides: Partial<import('../types/sanket').ComposerPayload> = {}): import('../types/sanket').ComposerPayload {
  return {
    text: '',
    additionalNotes: '',
    location: 'Bhopal, Madhya Pradesh',
    category: 'flooding',
    preferredLanguage: 'en',
    autoDetectLanguage: true,
    images: [],
    audio: null,
    video: null,
    ...overrides,
  };
}

test('UI labels fall back safely to English for an untranslated language', () => {
  assert.equal(getUiLabels('fr').heroHeadline, getUiLabels('en').heroHeadline);
  assert.equal(getUiLabels('hi').reportCta, 'घटना की रिपोर्ट करें');
});

test('language lookup has a safe fallback and RTL is only enabled for RTL catalogue entries', () => {
  assert.equal(getLanguageOption('not-a-language').code, LANGUAGE_CATALOGUE[0].code);
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('en'), false);
});

test('category labels provide a readable fallback for unknown values', () => {
  assert.equal(getCategoryLabel('flooding'), 'Flooding & Waterlogging');
  assert.equal(getCategoryLabel('unknown' as never), 'Community Incident');
});

test('duration formatting handles zero, fractions, negative values and long recordings', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(84.9), '01:24');
  assert.equal(formatDuration(-5), '00:00');
  assert.equal(formatDuration(3661), '61:01');
});

test('incident IDs are deterministic and zero-pad sequence numbers', () => {
  assert.equal(generateIncidentId(7, new Date('2026-12-07T12:00:00Z')), 'SNK-2026-0007');
  assert.equal(generateIncidentId(12345, new Date('2026-12-07T12:00:00Z')), 'SNK-2026-12345');
});

test('composer validation accepts each supported input mode independently', () => {
  const audio = {
    name: 'report.webm', durationSec: 8, url: 'blob:audio', mimeType: 'audio/webm',
    source: 'recorded' as const,
  };
  const image = {
    id: 'img-1', name: 'scene.jpg', sizeBytes: 100, url: 'blob:image', mimeType: 'image/jpeg',
  };
  const video = {
    name: 'scene.mp4', sizeBytes: 1000, durationSec: 12, url: 'blob:video',
    mimeType: 'video/mp4', source: 'uploaded' as const,
  };

  assert.equal(validateComposerInput(makePayload({ audio })).valid, true);
  assert.equal(validateComposerInput(makePayload({ images: [image] })).valid, true);
  assert.equal(validateComposerInput(makePayload({ video })).valid, true);
  assert.equal(validateComposerInput(makePayload({ text: 'Help!' })).valid, true);
});

test('composer validation rejects text shorter than five characters when no media exists', () => {
  const result = validateComposerInput(makePayload({ text: 'Help' }));
  assert.equal(result.valid, false);
  assert.match(result.error || '', /at least 5 characters/i);
});

test('report filters combine status, category and case-insensitive search', () => {
  const first = INITIAL_REPORTS[0];
  const result = filterReports(
    INITIAL_REPORTS,
    first.id.toLowerCase(),
    first.status,
    first.category,
  );
  assert.ok(result.some((report) => report.id === first.id));
  assert.ok(result.every((report) => report.status === first.status));
  assert.ok(result.every((report) => report.category === first.category));
  assert.equal(filterReports(INITIAL_REPORTS, 'no-such-report-xyz', 'All', 'All').length, 0);
});

test('alert filters combine severity and case-insensitive source/location search', () => {
  const first = INITIAL_ALERTS[0];
  const result = filterAlerts(INITIAL_ALERTS, first.source.toLowerCase(), first.severity);
  assert.ok(result.some((alert) => alert.id === first.id));
  assert.ok(result.every((alert) => alert.severity === first.severity));
  assert.equal(filterAlerts(INITIAL_ALERTS, 'no-such-alert-xyz', 'All').length, 0);
});

test('simulated multimodal analysis preserves voice, image and video evidence metadata', () => {
  const payload = makePayload({
    text: 'पानी तेजी से बढ़ रहा है और सड़क बंद है।',
    preferredLanguage: 'hi',
    audio: {
      name: 'voice.webm', durationSec: 9, url: 'blob:audio', mimeType: 'audio/webm',
      source: 'recorded', sampleTranscriptHint: 'पानी तेजी से बढ़ रहा है',
    },
    images: [{
      id: 'img-1', name: 'road.jpg', sizeBytes: 2048, url: 'blob:image', mimeType: 'image/jpeg',
    }],
    video: {
      name: 'flood.mp4', sizeBytes: 4096, durationSec: 20, url: 'blob:video',
      mimeType: 'video/mp4', source: 'uploaded',
    },
  });

  const analysis = buildSimulatedAnalysis(payload, 88, []);
  assert.equal(analysis.detectedLanguage, 'hi');
  assert.equal(analysis.userLanguageResult.languageCode, 'hi');
  assert.equal(analysis.englishResult.languageCode, 'en');
  assert.equal(analysis.userInputs.hasVoice, true);
  assert.equal(analysis.userInputs.images.length, 1);
  assert.equal(analysis.userInputs.video?.name, 'flood.mp4');
  assert.equal(analysis.evidence.voiceTranscript?.durationSec, 9);
  assert.equal(analysis.evidence.videoObservations?.durationSec, 20);
  assert.equal(analysis.evidence.imageObservations.length, 1);
});

test('simulation never upgrades AI inference to independently verified information', () => {
  const analysis = buildSimulatedAnalysis(
    makePayload({ text: 'Water is rising near the road.' }),
    89,
    [],
  );
  const inference = analysis.verification.find((item) => item.basis === 'AI Inference');
  assert.ok(inference);
  assert.equal(inference.state, 'Unverified');
  assert.match(inference.detail, /not independently verified/i);
});

test('plain-text export contains mode, both evidence and verification sections', () => {
  const analysis = buildSimulatedAnalysis(
    makePayload({ text: 'Water is rising near the road.' }),
    90,
    [],
  );
  const report = formatPlainTextReport(analysis, 'user');
  assert.match(report, /Prototype Simulation/);
  assert.match(report, /INFORMATION VERIFICATION/);
  assert.match(report, /RECOMMENDED ACTIONS/);
  assert.match(report, /SNK-2026-0090/);
});

test('classifyIncidentCategory accurately detects all civic and emergency categories from text and voice hints', () => {
  const flood = classifyIncidentCategory({
    text: 'Severe waterlogging and overflowing storm drain along main road.',
  });
  assert.equal(flood.category, 'flooding');
  assert.equal(flood.ambiguous, false);
  assert.equal(flood.reason, 'AI Suggested Category');

  const accident = classifyIncidentCategory({
    text: 'Road accident with an overturned truck blocking both lanes near bridge.',
  });
  assert.equal(accident.category, 'infrastructure');
  assert.equal(accident.ambiguous, false);

  const fire = classifyIncidentCategory({
    text: 'Thick smoke billowing and flames visible from a ground-floor warehouse fire.',
  });
  assert.equal(fire.category, 'fire');
  assert.equal(fire.confidence, 'high');

  const medical = classifyIncidentCategory({
    text: 'Medical emergency: unconscious person outside station, ambulance requested urgently.',
  });
  assert.equal(medical.category, 'medical');
  assert.equal(medical.ambiguous, false);

  const utility = classifyIncidentCategory({
    text: 'Power outage across Sector 7 after transformer sparking knocked out electricity.',
  });
  assert.equal(utility.category, 'utility');
  assert.equal(utility.ambiguous, false);

  const weather = classifyIncidentCategory({
    text: 'Severe hailstorm and squall wind gusts warning in coastal block.',
  });
  assert.equal(weather.category, 'weather');
  assert.equal(weather.ambiguous, false);

  // Voice transcript contribution
  const fromAudioTranscript = classifyIncidentCategory({
    text: 'Please review attached voice message urgently.',
    audioTranscript: 'मुख्य रस्त्यावर पाणी साचले आहे आणि नाला भरून वाहत आहे.',
  });
  assert.equal(fromAudioTranscript.category, 'flooding');
  assert.equal(fromAudioTranscript.ambiguous, false);
});

test('classifyIncidentCategory refuses to force an inaccurate category when input is vague or ambiguous', () => {
  const ambiguous = classifyIncidentCategory({
    text: 'Something strange is happening near the gate right now, please come check.',
  });
  assert.equal(ambiguous.category, '');
  assert.equal(ambiguous.ambiguous, true);
  assert.equal(ambiguous.confidence, 'low');
  assert.equal(ambiguous.reason, 'Category unclear — please select manually.');
});
