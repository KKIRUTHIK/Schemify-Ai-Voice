export type Lang = 'ta' | 'en' | 'hi' | 'ml' | 'te';

export type IntentCategory =
  | 'farmer'
  | 'education'
  | 'women'
  | 'employment'
  | 'housing'
  | 'health'
  | 'financial'
  | 'other';

export interface UserProfile {
  name?: string;
  age?: number;
  state?: string;
  district?: string;
  occupation?: string;
  income?: number; // approximate annual household income in INR
  ownsLand?: boolean;
  landAcres?: number;
  intent?: IntentCategory;
}

// Localized text for one language.
export interface SchemeText {
  schemeName: string;
  description: string;
  benefits: string;
  eligibility: string[];
  requiredDocuments: string[];
  applicationSteps: string[];
  offlineApply: string;
}

export interface Scheme {
  schemeId: string;
  schemeName: string; // English fallback
  governmentLevel: 'central' | 'state';
  department: string;
  targetCategory: IntentCategory[];
  description: string; // English fallback
  benefits: string; // English fallback
  eligibilityConditions: string[]; // English fallback
  requiredDocuments: string[]; // English fallback
  applicationSteps: string[]; // English fallback
  officialWebsite: string;
  officialSourceUrl: string;
  onlineApplyUrl?: string; // direct online application link
  offlineApply: string; // English: where to apply offline (govt office / e-sevai)
  applicableState: 'all' | string; // 'all' or state name
  minAge?: number;
  maxAge?: number;
  maxIncome?: number; // INR
  occupations?: string[];
  requiresLand?: boolean;
  verificationStatus: 'verified' | 'needs-verification';
  lastVerifiedDate: string;
  // Per-language translations. English uses the top-level fields as fallback.
  translations: Partial<Record<Exclude<Lang, 'en'>, SchemeText>>;
}

export interface SchemeMatch {
  scheme: Scheme;
  reasons: { lang: string; text: string }[];
  matchScore: number; // count of satisfied conditions, not a percentage eligibility
}

export type Sender = 'assistant' | 'user';

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  ts: number;
  stepId?: string;
  lang?: Lang;
}
