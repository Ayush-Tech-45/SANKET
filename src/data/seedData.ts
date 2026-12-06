import type {
  ComposerPayload,
  IncidentAnalysis,
  OfficialAlert,
} from '../types/sanket';

export const SAMPLE_FLOODING_IMAGE =
  '/src/assets/images/sample_flooding_street_1796358165336.jpg';
export const SAMPLE_FALLEN_TREE_IMAGE =
  '/src/assets/images/sample_fallen_tree_1796358165311.jpg';
export const ORGANIC_RELIEF_IMAGE =
  '/src/assets/images/organic_relief_about_1796358165617.jpg';

export const INITIAL_ALERTS: OfficialAlert[] = [
  {
    id: 'ALT-2026-081',
    bulletinCode: 'IMD-MH-2026-412',
    title: 'Heavy Rainfall & Urban Waterlogging Advisory — Western Maharashtra',
    category: 'Hydrological Advisory',
    source: 'India Meteorological Department (Regional Center)',
    sourceType: 'Official Meteorological',
    publishedAt: 'Today, 07:45 IST',
    location: 'Pune & Pimpri-Chinchwad Division',
    severity: 'Critical',
    summary:
      'Intense monsoon rain bands forecast over the next 6 hours with expected accumulation of 65–90 mm in low-lying neighborhoods and underpasses.',
    guidance: [
      'Avoid driving through flooded underpasses and riverside causeways.',
      'Keep emergency contacts and charged backup lights accessible.',
      'Report blocked storm drains or downed power lines to municipal helpline 1916.',
    ],
    sourceUrl: 'https://mausam.imd.gov.in/',
    isDemoData: true,
  },
  {
    id: 'ALT-2026-082',
    bulletinCode: 'MSED-PNQ-109',
    title: 'Scheduled Feeder Isolation Following High Wind Gusts',
    category: 'Grid Safety Notice',
    source: 'State Electricity Distribution Safety Desk',
    sourceType: 'Municipal Authority',
    publishedAt: 'Today, 06:20 IST',
    location: 'Kothrud, Karve Nagar & Shivajinagar Sectors',
    severity: 'Caution',
    summary:
      'Preventive feeder isolation is active on select overhead lines where tree branches have contacted 11kV conductors.',
    guidance: [
      'Maintain at least 10 meters clearance from any sagging or snapped overhead cable.',
      'Do not attempt to clear branches tangled in utility lines.',
    ],
    sourceUrl: 'https://www.mahadiscom.in/',
    isDemoData: true,
  },
  {
    id: 'ALT-2026-083',
    bulletinCode: 'NDMA-NW-204',
    title: 'Coastal High-Tide & Squally Wind Bulletin',
    category: 'Coastal Safety',
    source: 'National Disaster Management Authority',
    sourceType: 'Civil Defense',
    publishedAt: 'Yesterday, 18:10 IST',
    location: 'Konkan Coast & Greater Mumbai Shoreline',
    severity: 'Caution',
    summary:
      'High tide peaking at 4.4 meters coincides with gusty onshore winds; low-lying coastal roads may experience temporary saltwater surge.',
    guidance: [
      'Follow local coastal police barricades along promenades.',
      'Small fishing vessels advised to remain harbored until advisory lifts.',
    ],
    sourceUrl: 'https://ndma.gov.in/',
    isDemoData: true,
  },
  {
    id: 'ALT-2026-084',
    bulletinCode: 'PHD-WR-053',
    title: 'Post-Flood Water Boiling & Contamination Precaution',
    category: 'Public Health Bulletin',
    source: 'District Public Health Directorate',
    sourceType: 'Public Health',
    publishedAt: '2 days ago',
    location: 'Thane East & Kalyan Basin Wards',
    severity: 'Advisory',
    summary:
      'Residents in wards that experienced surface waterlogging are advised to boil drinking water for at least 3 minutes or use chlorination tablets for 48 hours.',
    guidance: [
      'Inspect overhead and underground sump covers for floodwater seepage.',
      'Visit nearest primary health center immediately if fever or gastrointestinal symptoms appear.',
    ],
    sourceUrl: 'https://mohfw.gov.in/',
    isDemoData: true,
  },
];

export const INITIAL_REPORTS: IncidentAnalysis[] = [
  {
    id: 'SNK-2026-0412',
    title: 'Monsoon Waterlogging Near Kothrud Bus Stand',
    category: 'flooding',
    createdAt: '2026-12-03T07:15:00.000Z',
    location: 'Paud Road, Kothrud, Pune',
    coordinates: { lat: 18.5074, lng: 73.8077 },
    detectedLanguage: 'mr',
    preferredLanguage: 'mr',
    status: 'Analysis Complete',
    analysisMode: 'simulated',
    userInputs: {
      text: 'पाऊस खूप वाढला आहे, बस डेपोजवळ रस्त्यावर पाणी साचले आहे आणि दुचाकी बंद पडत आहेत.',
      additionalNotes: 'Water level near ankle to knee height along eastern curb.',
      hasVoice: true,
      voiceDurationSec: 22,
      images: [{ name: 'kothrud_street_rain.jpg', url: SAMPLE_FLOODING_IMAGE }],
    },
    evidence: {
      voiceTranscript: {
        original:
          'बस स्टँडच्या बाजूला पाणी खूप वेगाने साचत आहे. नाल्याचे झाकण उघडे असण्याची शक्यता आहे.',
        english:
          'Water is accumulating rapidly beside the bus stand. A storm drain cover may be open beneath the water.',
        durationSec: 22,
        languageDetected: 'Marathi',
      },
      imageObservations: [
        {
          filename: 'kothrud_street_rain.jpg',
          previewUrl: SAMPLE_FLOODING_IMAGE,
          timestamp: '07:14 IST · Uploaded photo',
          observation:
            'AI visual observation: Standing monsoon water spans full lane width with pedestrians wading along stone wall perimeter.',
        },
      ],
      extractedSignals: [
        'Category: Flooding & Waterlogging',
        'Detected Language: Marathi (mr)',
        'Location Context: Paud Road, Kothrud, Pune',
        'Potential Open Drain Hazard Mentioned in Audio',
      ],
    },
    verification: [
      {
        id: 'v-1',
        claim: 'Submitted photograph and Marathi voice recording from Paud Road',
        state: 'Verified',
        basis: 'Direct Evidence',
        detail: 'Photo and audio clip were supplied directly by the community reporter.',
      },
      {
        id: 'v-2',
        claim: 'Heavy rainfall conditions in Pune & Pimpri-Chinchwad Division',
        state: 'Corroborated',
        basis: 'Official Source',
        detail:
          'Matches IMD-MH-2026-412 demonstration advisory forecasting 65–90 mm rainfall.',
        sourceName: 'India Meteorological Department (Demo)',
      },
      {
        id: 'v-3',
        claim: 'Open storm drain obstruction beneath surface water',
        state: 'Unverified',
        basis: 'AI Inference',
        detail:
          'Inferred from voice audio and surface water pattern; requires physical inspection by municipal crew.',
      },
    ],
    userLanguageResult: {
      languageCode: 'mr',
      languageLabel: 'मराठी (Marathi)',
      summary:
        'कोथरूड बस स्थानकाजवळ पौड रोडवर पावसामुळे पाणी साचल्याची नोंद प्राप्त झाली आहे. आवाज आणि छायाचित्रातून पादचारी व दुचाकीस्वारांना अडथळा येत असल्याचे दिसते.',
      structuredFields: {
        incident: 'रस्त्यावर पाणी साचणे आणि निचरा प्रणालीवर ताण',
        location: 'पौड रोड, कोथरूड, पुणे',
        evidenceSummary: 'मजकूर · २२ सेकंदांचा आवाज · १ छायाचित्र',
        reportedRisk: 'गुडघाभर पाणी आणि संभाव्य उघडे गटार',
        assessment: 'प्राथमिक पडताळणी — महापालिका पथकाची पाहणी आवश्यक',
        urgency: 'Caution',
      },
      recommendedActions: [
        {
          priority: 'Immediate',
          title: 'खोल पाण्यातून वाहन चालवणे किंवा चालणे टाळा',
          detail: 'पादचारी मार्गाच्या कडेने सुरक्षित अंतर ठेवा आणि खांबांना स्पर्श करू नका.',
        },
        {
          priority: 'Precaution',
          title: 'तात्पुरता इशारा चिन्हांकित करा',
          detail: 'उघड्या नाल्याचा संशय असल्यास इतर नागरिकांना सुरक्षित बाजूने जाण्यास सांगा.',
        },
        {
          priority: 'Follow-up',
          title: 'पुणे मनपा आपत्कालीन कक्ष १९१६ कडे अहवाल पाठवा',
          detail: 'छायाचित्र आणि नेमक्या ठिकाणासह ही नोंद शेअर करा.',
        },
      ],
      voiceNoteScript:
        'कोथरूड बस स्थानकाजवळ पाणी साचले आहे. कृपया खोल पाण्यातून जाणे टाळा आणि मनपा मदत क्रमांक १९१६ वर संपर्क साधा.',
    },
    englishResult: {
      languageCode: 'en',
      languageLabel: 'English',
      summary:
        'A Marathi multimodal report from Paud Road, Kothrud indicates rapid monsoon waterlogging obstructing two-wheelers and pedestrians, with a possible uncovered drain noted in audio.',
      structuredFields: {
        incident: 'Localized Street Waterlogging & Drainage Overflow',
        location: 'Paud Road, Kothrud, Pune',
        evidenceSummary: 'Text · 00:22 Voice Recording · 1 Photo',
        reportedRisk: 'Submerged curb, vehicle stalling, potential uncovered drain',
        assessment: 'Corroborated by regional rain advisory; field inspection required',
        urgency: 'Caution',
      },
      recommendedActions: [
        {
          priority: 'Immediate',
          title: 'Avoid wading or riding through submerged lanes',
          detail: 'Keep clear of utility poles and unmarked drainage channels.',
        },
        {
          priority: 'Precaution',
          title: 'Warn oncoming commuters near the bus depot',
          detail: 'Direct two-wheelers and pedestrians toward higher ground.',
        },
        {
          priority: 'Follow-up',
          title: 'Forward structured summary to Municipal Helpline 1916',
          detail: 'Include the photo evidence and Kothrud depot landmark.',
        },
      ],
      voiceNoteScript:
        'Waterlogging reported near Kothrud Bus Stand on Paud Road. Avoid submerged lanes and forward this structured report to municipal dispatch.',
    },
  },
  {
    id: 'SNK-2026-0408',
    title: 'Fallen Tree Blocking Suburban Feeder Road',
    category: 'infrastructure',
    createdAt: '2026-12-02T16:40:00.000Z',
    location: 'Baner Link Road, Pune',
    detectedLanguage: 'en',
    preferredLanguage: 'en',
    status: 'Verification Pending',
    analysisMode: 'simulated',
    userInputs: {
      text: 'Large tree snapped during wind squall and is blocking both lanes near the corner park. Traffic cannot pass.',
      additionalNotes: 'Overhead wire looks intact but tensioned.',
      hasVoice: false,
      images: [{ name: 'baner_fallen_tree.jpg', url: SAMPLE_FALLEN_TREE_IMAGE }],
    },
    evidence: {
      imageObservations: [
        {
          filename: 'baner_fallen_tree.jpg',
          previewUrl: SAMPLE_FALLEN_TREE_IMAGE,
          timestamp: '16:39 IST · Uploaded photo',
          observation:
            'AI visual observation: Mature tree canopy across full paved roadway; emergency responder vehicle visible upstream.',
        },
      ],
      extractedSignals: [
        'Category: Road & Infrastructure',
        'Full carriageway obstruction',
        'Potential overhead line tension noted',
      ],
    },
    verification: [
      {
        id: 'v-tree-1',
        claim: 'Photographic evidence of fallen tree obstructing roadway',
        state: 'Verified',
        basis: 'Direct Evidence',
        detail: 'Uploaded image clearly shows full-width road blockage.',
      },
      {
        id: 'v-tree-2',
        claim: 'Utility line tension risk assessment',
        state: 'Unverified',
        basis: 'AI Inference',
        detail: 'Requires certified electrical crew inspection before tree cutting begins.',
      },
    ],
    userLanguageResult: {
      languageCode: 'en',
      languageLabel: 'English',
      summary:
        'A fallen tree is obstructing both lanes on Baner Link Road following high wind gusts, with possible tension on nearby overhead cables.',
      structuredFields: {
        incident: 'Roadway Obstruction by Fallen Tree',
        location: 'Baner Link Road, Pune',
        evidenceSummary: 'Text · 1 Photo',
        reportedRisk: 'Blocked emergency access & possible utility line tension',
        assessment: 'Pending tree-authority and power-utility clearance',
        urgency: 'Caution',
      },
      recommendedActions: [
        {
          priority: 'Immediate',
          title: 'Do not cut or pull branches near overhead wires',
          detail: 'Wait for power utility isolation before clearing debris.',
        },
        {
          priority: 'Precaution',
          title: 'Reroute neighborhood traffic upstream',
          detail: 'Keep access clear for municipal tree-clearing and fire crews.',
        },
      ],
      voiceNoteScript:
        'Roadway blocked by fallen tree on Baner Link Road. Keep clear of overhead lines and wait for municipal clearance crew.',
    },
    englishResult: {
      languageCode: 'en',
      languageLabel: 'English',
      summary:
        'A fallen tree is obstructing both lanes on Baner Link Road following high wind gusts, with possible tension on nearby overhead cables.',
      structuredFields: {
        incident: 'Roadway Obstruction by Fallen Tree',
        location: 'Baner Link Road, Pune',
        evidenceSummary: 'Text · 1 Photo',
        reportedRisk: 'Blocked emergency access & possible utility line tension',
        assessment: 'Pending tree-authority and power-utility clearance',
        urgency: 'Caution',
      },
      recommendedActions: [
        {
          priority: 'Immediate',
          title: 'Do not cut or pull branches near overhead wires',
          detail: 'Wait for power utility isolation before clearing debris.',
        },
        {
          priority: 'Precaution',
          title: 'Reroute neighborhood traffic upstream',
          detail: 'Keep access clear for municipal tree-clearing and fire crews.',
        },
      ],
      voiceNoteScript:
        'Roadway blocked by fallen tree on Baner Link Road. Keep clear of overhead lines and wait for municipal clearance crew.',
    },
  },
  {
    id: 'SNK-2026-0399',
    title: 'Transformer Sparking & Power Loss in Residential Block',
    category: 'utility',
    createdAt: '2026-12-01T21:10:00.000Z',
    location: 'Sector 7, Indrayani Nagar',
    detectedLanguage: 'hi',
    preferredLanguage: 'hi',
    status: 'Processing',
    analysisMode: 'simulated',
    userInputs: {
      text: 'गली नंबर ४ के ट्रांसफॉर्मर से चिंगारी निकल रही है और पूरे ब्लॉक की बिजली चली गई है।',
      additionalNotes: 'Smell of burnt insulation near pole.',
      hasVoice: false,
      images: [],
    },
    evidence: {
      imageObservations: [],
      extractedSignals: [
        'Category: Power & Utility Outage',
        'Detected Language: Hindi (hi)',
        'Electrical arcing & insulation odor reported',
      ],
    },
    verification: [
      {
        id: 'v-hi-1',
        claim: 'Hindi text report of sparking transformer at Sector 7',
        state: 'Verified',
        basis: 'Direct Evidence',
        detail: 'Direct citizen report submitted in Hindi.',
      },
      {
        id: 'v-hi-2',
        claim: 'Feeder isolation matches regional utility notice',
        state: 'Corroborated',
        basis: 'Official Source',
        detail: 'Consistent with preventive feeder safety notices in adjacent sectors.',
      },
    ],
    userLanguageResult: {
      languageCode: 'hi',
      languageLabel: 'हिन्दी (Hindi)',
      summary:
        'इंद्रायणी नगर सेक्टर 7 की गली नंबर 4 में ट्रांसफॉर्मर से चिंगारी और बिजली गुल होने की सूचना दर्ज की गई है.',
      structuredFields: {
        incident: 'बिजली ट्रांसफॉर्मर में चिंगारी और सेवा बाधा',
        location: 'सेक्टर 7, इंद्रायणी नगर',
        evidenceSummary: 'हिन्दी पाठ विवरण',
        reportedRisk: 'विद्युत शॉर्ट सर्किट एवं आग का जोखिम',
        assessment: 'विद्युत वितरण आपातकालीन दल की जांच प्रक्रियाधीन',
        urgency: 'Critical',
      },
      recommendedActions: [
        {
          priority: 'Immediate',
          title: 'ट्रांसफॉर्मर खंभे से कम से कम 15 मीटर दूर रहें',
          detail: 'पानी या धातु की वस्तुओं को खंभे के पास न ले जाएं.',
        },
        {
          priority: 'Follow-up',
          title: 'विद्युत आपातकालीन हेल्पलाइन 1912 पर सूचित करें',
          detail: 'गली संख्या और जलने की गंध की जानकारी स्पष्ट दें.',
        },
      ],
      voiceNoteScript:
        'सेक्टर 7 में ट्रांसफॉर्मर से चिंगारी की सूचना है. खंभे से दूर रहें और तुरंत 1912 पर संपर्क करें.',
    },
    englishResult: {
      languageCode: 'en',
      languageLabel: 'English',
      summary:
        'A Hindi report from Sector 7, Indrayani Nagar notes sparking and burnt insulation odor from a lane transformer accompanied by a block-wide power outage.',
      structuredFields: {
        incident: 'Transformer Arcing & Power Outage',
        location: 'Sector 7, Indrayani Nagar',
        evidenceSummary: 'Hindi Text Description',
        reportedRisk: 'Electrical fire hazard and live equipment exposure',
        assessment: 'Escalated for utility isolation verification',
        urgency: 'Critical',
      },
      recommendedActions: [
        {
          priority: 'Immediate',
          title: 'Maintain 15-meter perimeter around the transformer pole',
          detail: 'Keep residents and vehicles clear until utility engineers arrive.',
        },
        {
          priority: 'Follow-up',
          title: 'Notify electricity emergency line 1912',
          detail: 'Mention burnt insulation odor for priority feeder shutdown.',
        },
      ],
      voiceNoteScript:
        'Transformer sparking reported in Sector 7, Indrayani Nagar. Stay 15 meters clear and contact utility emergency helpline 1912.',
    },
  },
];

export const SAMPLE_COMPOSER_SCENARIOS: Array<{
  id: string;
  label: string;
  payload: Partial<ComposerPayload> & {
    sampleImage?: { name: string; url: string };
    sampleVoiceHint?: string;
    sampleVoiceEnglish?: string;
  };
}> = [
  {
    id: 'marathi-flood',
    label: 'Marathi: Monsoon Waterlogging',
    payload: {
      text: 'आमच्या वस्तीत मुख्य रस्त्यावर गुडघाभर पाणी साचले आहे. लहान मुले आणि ज्येष्ठ नागरिक अडकले आहेत, कृपया त्वरित मार्गदर्शन द्या.',
      additionalNotes: 'Near Karve Statue underpass, water rising over the last 30 minutes.',
      location: 'Karve Nagar, Pune',
      category: 'flooding',
      preferredLanguage: 'mr',
      autoDetectLanguage: true,
      sampleImage: {
        name: 'karve_nagar_waterlogging.jpg',
        url: SAMPLE_FLOODING_IMAGE,
      },
      sampleVoiceHint:
        'कर्वे नगर अंडरपासजवळ पाण्याचा निचरा बंद झाला असून घरात पाणी शिरण्याची भीती आहे.',
      sampleVoiceEnglish:
        'Drainage near the Karve Nagar underpass is blocked and water may enter ground-floor homes.',
    },
  },
  {
    id: 'english-tree',
    label: 'English: Fallen Tree & Road Block',
    payload: {
      text: 'A large tree branch fell across the narrow hospital approach lane after strong wind gusts. Ambulances may have to detour.',
      additionalNotes: 'Traffic cones placed 30 meters ahead by neighbors.',
      location: 'Shivajinagar Ward 14',
      category: 'infrastructure',
      preferredLanguage: 'en',
      autoDetectLanguage: true,
      sampleImage: {
        name: 'hospital_lane_tree.jpg',
        url: SAMPLE_FALLEN_TREE_IMAGE,
      },
    },
  },
  {
    id: 'hindi-clinic',
    label: 'Hindi: Clinic Power & Cold-Chain Alert',
    payload: {
      text: 'सामुदायिक स्वास्थ्य केंद्र में तीन घंटे से बिजली नहीं है और जनरेटर का डीजल कम हो रहा है। वैक्सीन स्टोरेज का तापमान बढ़ रहा है।',
      additionalNotes: 'Primary Health Center Block B, backup battery at 20%.',
      location: 'Kalyan East, Thane District',
      category: 'medical',
      preferredLanguage: 'hi',
      autoDetectLanguage: true,
    },
  },
];
