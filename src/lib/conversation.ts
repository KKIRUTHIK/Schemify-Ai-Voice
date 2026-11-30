import type { IntentCategory, UserProfile } from '@/types';

// Normalize Indic Unicode digits (Devanagari, Tamil, Malayalam, Telugu) to ASCII digits.
export function normalizeDigits(text: string): string {
  const ranges: [number, number][] = [
    [0x0966, 0x096f], // Devanagari ०-९
    [0x0be6, 0x0bef], // Tamil ௦-௯
    [0x0d66, 0x0d6f], // Malayalam ൦-൯
    [0x0c66, 0x0c6f], // Telugu ౦-౯
  ];
  return text.replace(/[\u0966-\u096f\u0be6-\u0bef\u0d66-\u0d6f\u0c66-\u0c6f]/g, (ch) => {
    const code = ch.charCodeAt(0);
    for (const [start, end] of ranges) {
      if (code >= start && code <= end) {
        return String(code - start);
      }
    }
    return ch;
  });
}

// Keywords used to detect the user's intent from free speech across Tamil, English, Malayalam, Hindi, and Telugu.
const INTENT_KEYWORDS: Record<IntentCategory, string[]> = {
  farmer: [
    'farmer', 'agriculture', 'crop', 'land', 'kisan', 'farming',
    'விவசாய', 'விவசாயி', 'விவசாயம்', 'வயல்', 'நிலம்', 'உழவு', 'உழவர்', 'பயிர்',
    'കർഷക', 'കൃഷി', 'കൃഷിക്കാരൻ', 'ഭൂമി', 'വിള',
    'किसान', 'कृषि', 'खेती', 'फसल', 'खेत', 'भूमि', 'ज़मीन', 'जमीन',
    'రైతు', 'వ్యవసాయ', 'వ్యవసాయం', 'పంట', 'భూమి', 'పొలం',
  ],
  education: [
    'education', 'scholarship', 'study', 'student', 'school', 'college',
    'கல்வி', 'உதவித்தொகை', 'படிப்பு', 'மாணவர்', 'மாணவி', 'பள்ளி', 'கல்லூரி', 'ஸ்காலர்ஷிப்',
    'വിദ്യാഭ്യാസ', 'സ്കോളർഷിപ്പ്', 'പഠനം', 'വിദ്യാർത്ഥി', 'സ്കൂൾ', 'കോളേജ്',
    'शिक्षा', 'छात्रवृत्ति', 'पढ़ाई', 'छात्र', 'विद्यार्थी', 'स्कूल', 'कॉलेज',
    'విద్య', 'స్కాలర్‌షిప్', 'స్కాలర్షిప్', 'చదువు', 'విద్యార్థి', 'పాఠశాల', 'కళాశాల',
  ],
  women: [
    'women', 'woman', 'child', 'pregnant', 'maternity', 'mother', 'girl',
    'பெண்', 'பெண்கள்', 'மகளிர்', 'குழந்தை', 'கர்ப்ப', 'தாய்', 'மாது',
    'സ്ത്രീ', 'വനിത', 'കുട്ടി', 'ശിശു', 'ഗർഭിണി', 'പ്രസവ', 'അമ്മ', 'പെൺകുട്ടി',
    'महिला', 'बच्चे', 'बालिका', 'गर्भवती', 'मातृत्व', 'माँ', 'माता', 'लड़की',
    'మహిళ', 'మహిళల', 'పిల్లల', 'శిశు', 'గర్భిణి', 'ప్రసూతి', 'తల్లి', 'బాలిక',
  ],
  employment: [
    'job', 'employment', 'skill', 'work', 'unemployed', 'training',
    'வேலை', 'வேலைவாய்ப்பு', 'திறன்', 'வேலையில்லை', 'பயிற்சி', 'தொழிலாளி', 'சுயதொழில்', 'கூலி',
    'തൊഴിൽ', 'ജോലി', 'നൈപുണ്യം', 'കൗശല', 'പരിശീലനം', 'തൊഴിലില്ലായ്മ',
    'रोज़गार', 'रोजगार', 'नौकरी', 'कौशल', 'काम', 'प्रशिक्षण', 'बेरोज़गार', 'बेरोजगार',
    'ఉపాధి', 'ఉద్యోగం', 'నైపుణ్యం', 'పని', 'శిక్షణ', 'నిరుద్యోగ',
  ],
  housing: [
    'house', 'housing', 'shelter', 'home', 'awas',
    'வீடு', 'வீட்டு', 'குடியிருப்பு', 'தங்குமிடம்',
    'വീട്', 'വീടു', 'ഭവനം', 'ഭവന', 'താമസം',
    'घर', 'आवास', 'मकान',
    'ఇల్లు', 'గృహ', 'నివాసం',
  ],
  health: [
    'health', 'medical', 'hospital', 'insurance', 'pension', 'old age', 'senior',
    'சுகாதாரம்', 'மருத்துவ', 'மருத்துவம்', 'மருத்துவமனை', 'காப்பீடு', 'ஓய்வூதியம்', 'முதியோர்', 'பென்ஷன்',
    'ആരോഗ്യ', 'ചികിത്സ', 'ആശുപത്രി', 'ഇൻഷുറൻസ്', 'പെൻഷൻ', 'വാർദ്ധക്യ', 'വയോജന',
    'स्वास्थ्य', 'चिकित्सा', 'अस्पताल', 'बीमा', 'पेंशन', 'वृद्धावस्था', 'बुजुर्ग',
    'ఆరోగ్య', 'వైద్య', 'ఆసుపత్రి', 'బీమా', 'పెన్షన్', 'పింఛను', 'వృద్ధాప్య',
  ],
  financial: [
    'money', 'financial', 'cash', 'income', 'loan', 'savings',
    'பணம்', 'நிதி', 'பண உதவி', 'வருமானம்', 'கடன்',
    'പണം', 'സാമ്പത്തിക', 'വരുമാനം', 'വായ്പ',
    'पैसा', 'पैसे', 'वित्तीय', 'आर्थिक', 'आय', 'ऋण', 'नकद',
    'డబ్బు', 'ఆర్థిక', 'నగదు', 'ఆదాయం', 'రుణం',
  ],
  other: [
    'other',
    'பிற', 'வேறு', 'மற்ற',
    'മറ്റ്', 'മറ്റുള്ളവ',
    'अन्य', 'दूसरा', 'दूसरे',
    'ఇతర', 'వేరే',
  ],
};

export type StepId =
  | 'intent'
  | 'name'
  | 'age'
  | 'state'
  | 'occupation'
  | 'income'
  | 'land'
  | 'landAcres'
  | 'confirm';

export interface Step {
  id: StepId;
  needsLand: boolean;
}

export function detectIntent(text: string): IntentCategory | null {
  const lower = text.toLowerCase();
  let best: IntentCategory | null = null;
  let bestScore = 0;
  (Object.keys(INTENT_KEYWORDS) as IntentCategory[]).forEach((intent) => {
    const score = INTENT_KEYWORDS[intent].reduce(
      (acc, kw) => (lower.includes(kw) ? acc + 1 : acc),
      0,
    );
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  });
  return best;
}

const WORD_NUMBERS: [string, number][] = [
  ['half', 0.5], ['one', 1], ['two', 2], ['three', 3], ['four', 4], ['five', 5],
  ['six', 6], ['seven', 7], ['eight', 8], ['nine', 9], ['ten', 10],
  ['அரை', 0.5], ['ஒரு', 1], ['ஒன்று', 1], ['இரண்டு', 2], ['மூன்று', 3], ['நான்கு', 4], ['ஐந்து', 5],
  ['ஆறு', 6], ['ஏழு', 7], ['எட்டு', 8], ['ஒன்பது', 9], ['பத்து', 10],
  ['ഒരു', 1], ['ഒന്ന്', 1], ['രണ്ട്', 2], ['മൂന്ന്', 3], ['നാല്', 4], ['അഞ്ച്', 5],
  ['एक', 1], ['दो', 2], ['तीन', 3], ['चार', 4], ['पाँच', 5], ['पांच', 5],
  ['ఒక', 1], ['ఒకటి', 1], ['రెండు', 2], ['మూడు', 3], ['నాలుగు', 4], ['అయిదు', 5], ['ఐదు', 5],
];

const TAMIL_COMPOUND_INCOME: [string, number][] = [
  ['பத்தாயிரம்', 10000],
  ['இருபதாயிரம்', 20000],
  ['முப்பதாயிரம்', 30000],
  ['நாற்பதாயிரம்', 40000],
  ['ஐம்பதாயிரம்', 50000],
  ['அறுபதாயிரம்', 60000],
  ['எழுபதாயிரம்', 70000],
  ['எண்பதாயிரம்', 80000],
  ['தொண்ணூறாயிரம்', 90000],
];

const TAMIL_AGE_WORDS: [string, number][] = [
  ['பத்து', 10],
  ['இருபத்தைந்து', 25], ['இருபது', 20],
  ['முப்பத்தைந்து', 35], ['முப்பது', 30],
  ['நாற்பத்தைந்து', 45], ['நாற்பது', 40],
  ['ஐம்பத்தைந்து', 55], ['ஐம்பது', 50],
  ['அறுபத்தைந்து', 65], ['அறுபது', 60],
  ['எழுபத்தைந்து', 75], ['எழுபது', 70],
  ['எண்பது', 80],
];

function extractNumericValue(text: string): number | null {
  const normalized = normalizeDigits(text).replace(/,/g, '');
  const m = normalized.match(/\d+(\.\d+)?/);
  if (m) return parseFloat(m[0]);
  const lower = text.toLowerCase();
  for (const [word, value] of WORD_NUMBERS) {
    if (lower.includes(word)) return value;
  }
  return null;
}

export function parseAge(text: string): number | null {
  const normalized = normalizeDigits(text);
  const m = normalized.match(/\d{1,3}/);
  if (m) {
    const n = parseInt(m[0], 10);
    if (n >= 0 && n <= 120) return n;
    return null;
  }
  const lower = text.toLowerCase();
  for (const [word, ageVal] of TAMIL_AGE_WORDS) {
    if (lower.includes(word)) return ageVal;
  }
  return null;
}

export function parseIncome(text: string): number | null {
  const lower = text.toLowerCase();
  for (const [compound, val] of TAMIL_COMPOUND_INCOME) {
    if (lower.includes(compound)) return val;
  }
  let n = extractNumericValue(text);
  if (n == null) return null;
  // Handle "lakh" / Tamil / Malayalam / Hindi / Telugu multipliers.
  if (
    lower.includes('lakh') ||
    lower.includes('lac') ||
    lower.includes('லட்சம்') ||
    lower.includes('laksham') ||
    lower.includes('ലക്ഷം') ||
    lower.includes('लाख') ||
    lower.includes('లక్ష')
  ) {
    n = n * 100000;
  } else if (
    lower.includes('thousand') ||
    lower.includes('ஆயிரம்') ||
    lower.includes('ആയിരം') ||
    lower.includes('हज़ार') ||
    lower.includes('हजार') ||
    lower.includes('వేయి') ||
    lower.includes('వేలు')
  ) {
    n = n * 1000;
  }
  n = Math.round(n);
  if (n < 0 || n > 100000000) return null;
  return n;
}

export function parseAcres(text: string): number | null {
  const n = extractNumericValue(text);
  if (n == null) return null;
  if (n < 0 || n > 1000) return null;
  return n;
}

const YES_ASCII_WORDS = ['yes', 'yeah', 'yup', 'correct', 'right', 'ok', 'okay', 'sure', 'true', 'haan', 'ha', 'ji', 'athe', 'avunu', 'aama'];
const YES_INDIC_WORDS = [
  'ஆம்', 'ஆமாம்', 'ஆமா', 'சரி', 'சரிங்க', 'கொள்ளு', 'சொல்லு', 'உண்டு', 'இருக்கு', 'இருக்கிறது', 'ஓகே',
  'അതെ', 'ശരി', 'ഉണ്ട്', 'ഓക്കേ',
  'हाँ', 'हां', 'जी', 'जी हाँ', 'सही', 'ठीक',
  'అవును', 'సరే', 'ఉంది', 'నిజమే',
];

const NO_ASCII_WORDS = ['no', 'nope', 'wrong', 'incorrect', 'false', 'nahi', 'nahin', 'illa', 'ille', 'kaadu', 'ledu'];
const NO_INDIC_WORDS = [
  'இல்லை', 'இல்லைங்க', 'இல்லையே', 'இல்ல', 'வேண்டாம்', 'கிடையாது',
  'ഇല്ല', 'അല്ല', 'വേണ്ട',
  'नहीं', 'नही', 'ना', 'गलत',
  'కాదు', 'లేదు', 'వద్దు',
];

function matchesWordList(lower: string, asciiWords: string[], indicWords: string[]): boolean {
  if (indicWords.some((w) => lower.includes(w))) return true;
  return asciiWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
}

export function parseYesNo(text: string): boolean | null {
  const lower = text.toLowerCase().trim();
  if (matchesWordList(lower, NO_ASCII_WORDS, NO_INDIC_WORDS)) return false;
  if (matchesWordList(lower, YES_ASCII_WORDS, YES_INDIC_WORDS)) return true;
  return null;
}

const SKIP_WORDS = [
  'skip',
  'தவிர்', 'வேண்டாம்', 'ஸ்கிப்', 'தவிர்க்கவும்', 'விடு',
  'ഒഴിവാക്കുക', 'വേണ്ട',
  'छोड़ें', 'स्किप', 'नहीं बताना',
  'వదిలేయండి', 'వద్దు', 'స్కిప్',
];

export function isSkipCommand(text: string): boolean {
  const lower = text.trim().toLowerCase();
  return SKIP_WORDS.some((w) => lower === w);
}

const STATE_PATTERNS: { pattern: string; canonical: string }[] = [
  { pattern: 'tamil nadu', canonical: 'Tamil Nadu' },
  { pattern: 'tamilnadu', canonical: 'Tamil Nadu' },
  { pattern: 'தமிழ்நாடு', canonical: 'Tamil Nadu' },
  { pattern: 'தமிழ் நாடு', canonical: 'Tamil Nadu' },
  { pattern: 'तमिलनाडु', canonical: 'Tamil Nadu' },
  { pattern: 'തമിഴ്നാട്', canonical: 'Tamil Nadu' },
  { pattern: 'തമിഴ്‌നാട്', canonical: 'Tamil Nadu' },
  { pattern: 'తమిళనాడు', canonical: 'Tamil Nadu' },
  { pattern: 'kerala', canonical: 'Kerala' },
  { pattern: 'கேரளம்', canonical: 'Kerala' },
  { pattern: 'கேரளா', canonical: 'Kerala' },
  { pattern: 'കേരളം', canonical: 'Kerala' },
  { pattern: 'കേരള', canonical: 'Kerala' },
  { pattern: 'केरल', canonical: 'Kerala' },
  { pattern: 'కేరళ', canonical: 'Kerala' },
  { pattern: 'karnataka', canonical: 'Karnataka' },
  { pattern: 'கர்நாடகா', canonical: 'Karnataka' },
  { pattern: 'കർണാടക', canonical: 'Karnataka' },
  { pattern: 'कर्नाटक', canonical: 'Karnataka' },
  { pattern: 'కర్ణాటక', canonical: 'Karnataka' },
  { pattern: 'andhra pradesh', canonical: 'Andhra Pradesh' },
  { pattern: 'ఆంధ్ర ప్రదేశ్', canonical: 'Andhra Pradesh' },
  { pattern: 'ఆంధ్రప్రదేశ్', canonical: 'Andhra Pradesh' },
  { pattern: 'आंध्र प्रदेश', canonical: 'Andhra Pradesh' },
  { pattern: 'ആന്ധ്രാപ്രദേശ്', canonical: 'Andhra Pradesh' },
  { pattern: 'telangana', canonical: 'Telangana' },
  { pattern: 'तेलंगाना', canonical: 'Telangana' },
  { pattern: 'തെലങ്കാന', canonical: 'Telangana' },
  { pattern: 'తెలంగాణ', canonical: 'Telangana' },
  { pattern: 'maharashtra', canonical: 'Maharashtra' },
  { pattern: 'महाराष्ट्र', canonical: 'Maharashtra' },
  { pattern: 'uttar pradesh', canonical: 'Uttar Pradesh' },
  { pattern: 'उत्तर प्रदेश', canonical: 'Uttar Pradesh' },
  { pattern: 'madhya pradesh', canonical: 'Madhya Pradesh' },
  { pattern: 'मध्य प्रदेश', canonical: 'Madhya Pradesh' },
  { pattern: 'gujarat', canonical: 'Gujarat' },
  { pattern: 'गुजरात', canonical: 'Gujarat' },
  { pattern: 'rajasthan', canonical: 'Rajasthan' },
  { pattern: 'राजस्थान', canonical: 'Rajasthan' },
  { pattern: 'west bengal', canonical: 'West Bengal' },
  { pattern: 'odisha', canonical: 'Odisha' },
  { pattern: 'bihar', canonical: 'Bihar' },
  { pattern: 'बिहार', canonical: 'Bihar' },
  { pattern: 'punjab', canonical: 'Punjab' },
  { pattern: 'पंजाब', canonical: 'Punjab' },
  { pattern: 'haryana', canonical: 'Haryana' },
  { pattern: 'delhi', canonical: 'Delhi' },
  { pattern: 'दिल्ली', canonical: 'Delhi' },
  { pattern: 'ഡൽഹി', canonical: 'Delhi' },
  { pattern: 'ఢిల్లీ', canonical: 'Delhi' },
];

const TN_DISTRICTS = [
  'சென்னை', 'மதுரை', 'கோயம்புத்தூர்', 'கோவை', 'திருச்சி', 'திருச்சிராப்பள்ளி',
  'சேலம்', 'திருநெல்வேலி', 'நெல்லை', 'வேலூர்', 'தஞ்சாவூர்', 'ஈரோடு', 'திருப்பூர்',
  'தூத்துக்குடி', 'திண்டுக்கல்', 'காஞ்சிபுரம்', 'கடலூர்', 'நாகர்கோவில்', 'கன்னியாகுமரி',
  'chennai', 'madurai', 'coimbatore', 'trichy', 'tiruchirappalli', 'salem',
  'tirunelveli', 'vellore', 'thanjavur', 'erode', 'tiruppur', 'thoothukudi',
  'dindigul', 'kanchipuram', 'cuddalore', 'nagercoil', 'kanyakumari',
];

export function parseState(text: string): { state?: string; district?: string } {
  const cleaned = text.trim();
  const parts = cleaned.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const matchedFirst = STATE_PATTERNS.find((sp) => parts[0].toLowerCase().includes(sp.pattern));
    if (matchedFirst) {
      return {
        state: matchedFirst.canonical,
        district: parts.slice(1).join(', '),
      };
    }
    const matchedSecond = STATE_PATTERNS.find((sp) => parts[1].toLowerCase().includes(sp.pattern));
    if (matchedSecond) {
      return {
        state: matchedSecond.canonical,
        district: parts[0],
      };
    }
    return {
      state: parts[0],
      district: parts.slice(1).join(', '),
    };
  }
  const lower = cleaned.toLowerCase();
  const found = STATE_PATTERNS.find((sp) => lower.includes(sp.pattern));
  if (found) {
    const idx = lower.indexOf(found.pattern);
    const before = cleaned.slice(0, idx);
    const after = cleaned.slice(idx + found.pattern.length);
    const district = `${before} ${after}`.replace(/[,،]/g, '').trim();
    return { state: found.canonical, district: district || undefined };
  }
  if (TN_DISTRICTS.some((d) => lower.includes(d))) {
    return { state: 'Tamil Nadu', district: cleaned };
  }
  return { state: cleaned };
}

export function buildSteps(intent: IntentCategory | undefined): Step[] {
  const needsLand = intent === 'farmer';
  const steps: Step[] = [
    { id: 'intent', needsLand },
    { id: 'name', needsLand },
    { id: 'age', needsLand },
    { id: 'state', needsLand },
    { id: 'occupation', needsLand },
    { id: 'income', needsLand },
  ];
  if (needsLand) {
    steps.push({ id: 'land', needsLand });
    steps.push({ id: 'landAcres', needsLand });
  }
  steps.push({ id: 'confirm', needsLand });
  return steps;
}

export function stepIndex(steps: Step[], id: StepId): number {
  return steps.findIndex((s) => s.id === id);
}

export function progressPct(steps: Step[], current: StepId): number {
  const idx = stepIndex(steps, current);
  if (idx < 0) return 0;
  return Math.round((idx / (steps.length - 1)) * 100);
}

export function summarizeProfile(profile: UserProfile): string {
  return [
    profile.name ? profile.name : '',
    profile.age != null ? `${profile.age}` : '',
    profile.state ? profile.state : '',
    profile.district ? profile.district : '',
    profile.occupation ? profile.occupation : '',
    profile.income != null ? `₹${profile.income}` : '',
    profile.ownsLand != null ? (profile.ownsLand ? 'land' : 'no land') : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
