import { schemes } from '@/data/schemes';
import type { Scheme, SchemeMatch, UserProfile, IntentCategory } from '@/types';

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

function normalizeState(state?: string): string {
  return (state ?? '').trim().toLowerCase();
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
  return scheme.occupations.some((o) => occ.includes(o.toLowerCase()));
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
    const reasons: { en: string; ta: string }[] = [];
    let score = 0;
    let disqualified = false;

    // Intent match contributes most strongly.
    const intent = matchesIntent(scheme, profile);
    if (intent === true) {
      score += 3;
      reasons.push({
        en: `Matches your area of interest: ${profile.intent}.`,
        ta: `உங்கள் தேவையுடன் பொருந்துகிறது: ${profile.intent}.`,
      });
    } else if (intent === false) {
      // Don't hard-disqualify — scheme may still match other categories.
    }

    const age = matchesAge(scheme, profile);
    if (age === true) {
      score += 2;
      reasons.push({
        en: 'Your age falls within the scheme’s age criteria.',
        ta: 'உங்கள் வயது திட்டத்தின் வயது அளவுகோலுக்குள் உள்ளது.',
      });
    } else if (age === false) {
      disqualified = true;
    }

    const income = matchesIncome(scheme, profile);
    if (income === true) {
      score += 2;
      reasons.push({
        en: 'Your reported household income is within the scheme’s income limit.',
        ta: 'உங்கள் குடும்ப வருமானம் திட்டத்தின் வருமான வரம்பிற்குள் உள்ளது.',
      });
    } else if (income === false) {
      disqualified = true;
    }

    const state = matchesState(scheme, profile);
    if (state === true) {
      score += 2;
      if (scheme.applicableState !== 'all') {
        reasons.push({
          en: `Available in your state (${profile.state}).`,
          ta: `உங்கள் மாநிலத்தில் (${profile.state}) கிடைக்கிறது.`,
        });
      }
    } else if (state === false) {
      disqualified = true;
    }

    const occ = matchesOccupation(scheme, profile);
    if (occ === true) {
      score += 2;
      reasons.push({
        en: `Relevant to your occupation (${profile.occupation}).`,
        ta: `உங்கள் தொழிலுடன் (${profile.occupation}) தொடர்புடையது.`,
      });
    }

    const land = matchesLand(scheme, profile);
    if (land === true) {
      score += 2;
      reasons.push({
        en: 'You own cultivable land, which is required for this scheme.',
        ta: 'இந்தத் திட்டத்திற்குத் தேவையான விவசாய நிலம் உங்களிடம் உள்ளது.',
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
