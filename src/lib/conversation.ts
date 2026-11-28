import type { IntentCategory, UserProfile } from '@/types';

// Keywords used to detect the user's intent from free speech in Tamil & English.
const INTENT_KEYWORDS: Record<IntentCategory, string[]> = {
  farmer: ['farmer', 'agriculture', 'crop', 'land', 'விவசாய', 'விவசாயி', 'விவசாயம்', 'வயல்', 'நிலம்', 'உழவு'],
  education: ['education', 'scholarship', 'study', 'student', 'school', 'college', 'கல்வி', 'உதவித்தொகை', 'படிப்பு', 'மாணவர்', 'பள்ளி', 'கல்லூரி'],
  women: ['women', 'woman', 'child', 'pregnant', 'maternity', 'mother', 'girl', 'பெண்', 'பெண்கள்', 'குழந்தை', 'கர்ப்ப', 'தாய்', 'மாது'],
  employment: ['job', 'employment', 'skill', 'work', 'unemployed', 'வேலை', 'வேலைவாய்ப்பு', 'திறன்', 'வேலையில்லை'],
  housing: ['house', 'housing', 'shelter', 'வீடு', 'குடியிருப்பு', 'தங்குமிடம்'],
  health: ['health', 'medical', 'hospital', 'insurance', 'pension', 'old age', 'சுகாதாரம்', 'மருத்துவம்', 'மருத்துவமனை', 'காப்பீடு', 'ஓய்வூதியம்', 'முதியோர்'],
  financial: ['money', 'financial', 'cash', 'income', 'பணம்', 'நிதி', 'பண உதவி', 'வருமானம்'],
  other: ['other', 'பிற', 'வேறு'],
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

export function parseAge(text: string): number | null {
  const m = text.match(/\d{1,3}/);
  if (!m) return null;
  const n = parseInt(m[0], 10);
  if (n < 0 || n > 120) return null;
  return n;
}

export function parseIncome(text: string): number | null {
  const m = text.replace(/,/g, '').match(/\d{2,7}/);
  if (!m) return null;
  let n = parseInt(m[0], 10);
  // Handle "lakh" / "லட்சம்" multipliers.
  const lower = text.toLowerCase();
  if (lower.includes('lakh') || lower.includes('லட்சம்') || lower.includes('laksham')) {
    n = n * 100000;
  } else if (lower.includes('thousand') || lower.includes('ஆயிரம்')) {
    n = n * 1000;
  }
  if (n < 0 || n > 100000000) return null;
  return n;
}

export function parseAcres(text: string): number | null {
  const m = text.replace(/,/g, '').match(/\d+(\.\d+)?/);
  if (!m) return null;
  const n = parseFloat(m[0]);
  if (n < 0 || n > 1000) return null;
  return n;
}

const YES_WORDS = ['yes', 'yeah', 'correct', 'right', 'ok', 'okay', 'sure', 'ஆம்', 'சரி', 'கொள்ளு', 'சொல்லு'];
const NO_WORDS = ['no', 'nope', 'wrong', 'incorrect', 'இல்லை', 'இல்ல', 'வேண்டாம்'];

export function parseYesNo(text: string): boolean | null {
  const lower = text.toLowerCase().trim();
  if (YES_WORDS.some((w) => lower.includes(w))) return true;
  if (NO_WORDS.some((w) => lower.includes(w))) return false;
  return null;
}

export function parseState(text: string): { state?: string; district?: string } {
  const cleaned = text.trim();
  // Try "state, district" or "district, state" patterns.
  const parts = cleaned.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { state: parts[0], district: parts.slice(1).join(', ') };
  }
  // Heuristic: detect known state names in the string.
  const states = [
    'tamil nadu', 'tamilnadu', 'தமிழ்நாடு',
    'kerala', 'கேரளம்',
    'karnataka', 'கர்நாடகா',
    'andhra pradesh', 'ఆంధ్ర ప్రదేశ్',
    'telangana',
    'maharashtra',
    'uttar pradesh',
    'madhya pradesh',
    'gujarat',
    'rajasthan',
    'west bengal',
    'odisha',
    'bihar',
    'punjab',
    'haryana',
    'delhi',
  ];
  const lower = cleaned.toLowerCase();
  const found = states.find((s) => lower.includes(s));
  if (found) {
    const district = cleaned.replace(new RegExp(found, 'i'), '').replace(/[,،]/g, '').trim();
    return { state: found, district: district || undefined };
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
  return Math.round(((idx) / (steps.length - 1)) * 100);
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
  ].filter(Boolean).join(' · ');
}
