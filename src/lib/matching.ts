import { schemes } from '@/data/schemes';
import type { Scheme, SchemeMatch, UserProfile, IntentCategory, Lang } from '@/types';

const intentToCategory: Record<IntentCategory, IntentCategory[]> = {
  farmer: ['farmer'],
  education: ['education'],
  women: ['women'],
  employment: ['employment'],
  housing: ['housing'],
  health: ['health'],
  financial: ['financial'],
  other: [],
};

const STATE_ALIASES: Record<string, string> = {
  tamilnadu: 'tamil nadu',
  'tamil nadu': 'tamil nadu',
  'தமிழ்நாடு': 'tamil nadu',
  'तमिलनाडु': 'tamil nadu',
  'തമിഴ്നാട്': 'tamil nadu',
  'തമിഴ്‌നാട്': 'tamil nadu',
  'తమిళనాడు': 'tamil nadu',
};

const OCCUPATION_SYNONYMS: Record<string, string[]> = {
  student: ['student', 'மாணவர்', 'மாணவி', 'छात्र', 'छात्रा', 'विद्यार्थी', 'വിദ്യാർത്ഥി', 'വിദ്യാർഥി', 'విద్యార్థి'],
  fisher: ['fisher', 'fisherman', 'fisheries', 'மீனவர்', 'मछुआरा', 'മത്സ്യത്തൊഴിലാളി', 'మత్స్యకారుడు'],
  'fish farmer': ['fish farmer', 'மீன் வளர்ப்பு', 'मत्स्य पालक', 'മത്സ്യകൃഷി', 'చేపల పెంపకం'],
  fisheries: ['fisheries', 'மீன்வளம்', 'मत्स्य पालन', 'ഫിഷറീസ്', 'మత్స్య'],
  unemployed: ['unemployed', 'வேலையில்லாத', 'வேலையில்லை', 'बेरोजगार', 'തൊഴിൽരഹിത', 'നിരുദ്യോഗി', 'నిరుద్యోగి'],
  youth: ['youth', 'இளைஞர்', 'युवा', 'യുവാവ്', 'യുവജനം', 'యువత'],
};

const INTENT_LABELS: Record<Lang, Record<IntentCategory, string>> = {
  en: {
    farmer: 'farmer assistance',
    education: 'education',
    women: 'women and child welfare',
    employment: 'employment',
    housing: 'housing',
    health: 'health',
    financial: 'financial assistance',
    other: 'other welfare',
  },
  ta: {
    farmer: 'விவசாய உதவி',
    education: 'கல்வி',
    women: 'பெண்கள் & குழந்தைகள் நலன்',
    employment: 'வேலைவாய்ப்பு',
    housing: 'வீடு',
    health: 'சுகாதாரம்',
    financial: 'நிதி உதவி',
    other: 'பிற திட்டங்கள்',
  },
  ml: {
    farmer: 'കർഷക സഹായം',
    education: 'വിദ്യാഭ്യാസം',
    women: 'വനിതാ-ശിശു ക്ഷേമം',
    employment: 'തൊഴിൽ',
    housing: 'ഭവന നിർമ്മാണം',
    health: 'ആരോഗ്യം',
    financial: 'സാമ്പത്തിക സഹായം',
    other: 'മറ്റ് പദ്ധതികൾ',
  },
  hi: {
    farmer: 'किसान सहायता',
    education: 'शिक्षा',
    women: 'महिला एवं बाल कल्याण',
    employment: 'रोज़गार',
    housing: 'आवास',
    health: 'स्वास्थ्य',
    financial: 'वित्तीय सहायता',
    other: 'अन्य योजनाएँ',
  },
  te: {
    farmer: 'రైతు సహాయం',
    education: 'విద్య',
    women: 'మహిళా మరియు శిశు సంక్షేమం',
    employment: 'ఉపాధి',
    housing: 'గృహ నిర్మాణం',
    health: 'ఆరోగ్యం',
    financial: 'ఆర్థిక సహాయం',
    other: 'ఇతర పథకాలు',
  },
};

function pushReasons(
  reasons: { lang: string; text: string }[],
  byLang: Record<Lang, string>,
) {
  (['en', 'ta', 'ml', 'hi', 'te'] as Lang[]).forEach((lang) => {
    reasons.push({ lang, text: byLang[lang] });
  });
}

function normalizeState(state?: string): string {
  const cleaned = (state ?? '').trim().toLowerCase();
  return STATE_ALIASES[cleaned] ?? cleaned;
}

function matchesAge(scheme: Scheme, profile: UserProfile): boolean | null {
  if (profile.age == null) return null;
  if (scheme.minAge != null && profile.age < scheme.minAge) return false;
  if (scheme.maxAge != null && profile.age > scheme.maxAge) return false;
  return true;
}

function matchesIncome(scheme: Scheme, profile: UserProfile): boolean | null {
  if (profile.income == null || scheme.maxIncome == null) return null;
  return profile.income <= scheme.maxIncome;
}

function matchesState(scheme: Scheme, profile: UserProfile): boolean | null {
  if (!profile.state) return null;
  if (scheme.applicableState === 'all') return true;
  return normalizeState(scheme.applicableState) === normalizeState(profile.state);
}

function matchesOccupation(scheme: Scheme, profile: UserProfile): boolean | null {
  if (!scheme.occupations || scheme.occupations.length === 0 || !profile.occupation) return null;
  const occ = profile.occupation.toLowerCase();
  return scheme.occupations.some((o) => {
    const key = o.toLowerCase();
    if (occ.includes(key)) return true;
    const synonyms = OCCUPATION_SYNONYMS[key];
    return synonyms ? synonyms.some((syn) => occ.includes(syn.toLowerCase())) : false;
  });
}

function matchesLand(scheme: Scheme, profile: UserProfile): boolean | null {
  if (!scheme.requiresLand) return null;
  if (profile.ownsLand == null) return null;
  return profile.ownsLand === true;
}

function matchesIntent(scheme: Scheme, profile: UserProfile): boolean | null {
  if (!profile.intent) return null;
  const wanted = intentToCategory[profile.intent];
  if (wanted.length === 0) return null;
  return scheme.targetCategory.some((c) => wanted.includes(c));
}

export function matchSchemes(profile: UserProfile): SchemeMatch[] {
  const results: SchemeMatch[] = [];

  for (const scheme of schemes) {
    const reasons: { lang: string; text: string }[] = [];
    let score = 0;
    let disqualified = false;

    // Intent match contributes most strongly.
    const intent = matchesIntent(scheme, profile);
    if (intent === true && profile.intent) {
      const iKey = profile.intent;
      score += 3;
      pushReasons(reasons, {
        en: `Matches your area of interest: ${INTENT_LABELS.en[iKey]}.`,
        ta: `உங்கள் தேவையுடன் பொருந்துகிறது: ${INTENT_LABELS.ta[iKey]}.`,
        ml: `നിങ്ങളുടെ ആവശ്യവുമായി പൊരുത്തപ്പെടുന്നു: ${INTENT_LABELS.ml[iKey]}.`,
        hi: `आपकी रुचि के क्षेत्र से मेल खाता है: ${INTENT_LABELS.hi[iKey]}.`,
        te: `మీ ఆసక్తి ఉన్న విభాగానికి సరిపోతుంది: ${INTENT_LABELS.te[iKey]}.`,
      });
    } else if (intent === false) {
      // Don't hard-disqualify — scheme may still match other categories.
    }

    const age = matchesAge(scheme, profile);
    if (age === true) {
      score += 2;
      pushReasons(reasons, {
        en: 'Your age falls within the scheme’s age criteria.',
        ta: 'உங்கள் வயது திட்டத்தின் வயது அளவுகோலுக்குள் உள்ளது.',
        ml: 'നിങ്ങളുടെ പ്രായം പദ്ധതിയുടെ പ്രായപരിധിക്കുള്ളിലാണ്.',
        hi: 'आपकी आयु योजना के आयु मानदंड के अंतर्गत आती है।',
        te: 'మీ వయస్సు పథకం వయోపరిమితికి సరిపోతుంది.',
      });
    } else if (age === false) {
      disqualified = true;
    }

    const income = matchesIncome(scheme, profile);
    if (income === true) {
      score += 2;
      pushReasons(reasons, {
        en: 'Your reported household income is within the scheme’s income limit.',
        ta: 'உங்கள் குடும்ப வருமானம் திட்டத்தின் வருமான வரம்பிற்குள் உள்ளது.',
        ml: 'നിങ്ങളുടെ കുടുംബ വരുമാനം പദ്ധതിയുടെ വരുമാന പരിധിക്കുള്ളിലാണ്.',
        hi: 'आपकी पारिवारिक आय योजना की आय सीमा के भीतर है।',
        te: 'మీ కుటుంబ ఆదాయం పథకం ఆదాయ పరిమితిలోపు ఉంది.',
      });
    } else if (income === false) {
      disqualified = true;
    }

    const state = matchesState(scheme, profile);
    if (state === true) {
      score += 2;
      if (scheme.applicableState !== 'all') {
        pushReasons(reasons, {
          en: `Available in your state (${profile.state}).`,
          ta: `உங்கள் மாநிலத்தில் (${profile.state}) கிடைக்கிறது.`,
          ml: `നിങ്ങളുടെ സംസ്ഥാനത്ത് (${profile.state}) ലഭ്യമാണ്.`,
          hi: `आपके राज्य (${profile.state}) में उपलब्ध है।`,
          te: `మీ రాష్ట్రంలో (${profile.state}) అందుబాటులో ఉంది.`,
        });
      }
    } else if (state === false) {
      disqualified = true;
    }

    const occ = matchesOccupation(scheme, profile);
    if (occ === true) {
      score += 2;
      pushReasons(reasons, {
        en: `Relevant to your occupation (${profile.occupation}).`,
        ta: `உங்கள் தொழிலுடன் (${profile.occupation}) தொடர்புடையது.`,
        ml: `നിങ്ങളുടെ തൊഴിലുമായി (${profile.occupation}) ബന്ധപ്പെട്ടിരിക്കുന്നു.`,
        hi: `आपके व्यवसाय (${profile.occupation}) से संबंधित है।`,
        te: `మీ వృత్తి (${profile.occupation}) కు సంబంధించినది.`,
      });
    }

    const land = matchesLand(scheme, profile);
    if (land === true) {
      score += 2;
      pushReasons(reasons, {
        en: 'You own cultivable land, which is required for this scheme.',
        ta: 'இந்தத் திட்டத்திற்குத் தேவையான விவசாய நிலம் உங்களிடம் உள்ளது.',
        ml: 'ഈ പദ്ധതിക്ക് ആവശ്യമായ കൃഷിഭൂമി നിങ്ങളുടെ കൈവശമുണ്ട്.',
        hi: 'आपके पास खेती योग्य भूमि है, जो इस योजना के लिए आवश्यक है।',
        te: 'ఈ పథకానికి అవసరమైన సాగు భూమి మీకు ఉంది.',
      });
    } else if (land === false) {
      disqualified = true;
    }

    // Schemes with no intent signal must still surface if other criteria hit.
    if (disqualified) continue;
    if (score === 0) continue;
    results.push({ scheme, reasons, matchScore: score });
  }

  results.sort((a, b) => b.matchScore - a.matchScore);
  return results;
}
