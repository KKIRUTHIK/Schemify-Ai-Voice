import type { Lang, Scheme, SchemeText, SchemeMatch } from '@/types';

export function schemeText(scheme: Scheme, lang: Lang): SchemeText {
  if (lang === 'en') {
    return {
      schemeName: scheme.schemeName,
      description: scheme.description,
      benefits: scheme.benefits,
      eligibility: scheme.eligibilityConditions,
      requiredDocuments: scheme.requiredDocuments,
      applicationSteps: scheme.applicationSteps,
      offlineApply: scheme.offlineApply,
    };
  }
  const t = scheme.translations[lang];
  if (t) return t;
  // Fallback to English if translation missing.
  return {
    schemeName: scheme.schemeName,
    description: scheme.description,
    benefits: scheme.benefits,
    eligibility: scheme.eligibilityConditions,
    requiredDocuments: scheme.requiredDocuments,
    applicationSteps: scheme.applicationSteps,
    offlineApply: scheme.offlineApply,
  };
}

export function matchReasons(match: SchemeMatch, lang: Lang): string[] {
  return match.reasons
    .filter((r) => r.lang === lang)
    .map((r) => r.text);
}
