import { describe, it, expect } from 'vitest';
import { matchSchemes } from '@/lib/matching';
import { detectIntent, parseAge, parseIncome, parseYesNo, parseAcres, parseState } from '@/lib/conversation';

describe('detectIntent', () => {
  it('detects farmer intent in English', () => {
    expect(detectIntent('I am a farmer looking for help')).toBe('farmer');
  });
  it('detects education intent in Tamil', () => {
    expect(detectIntent('எனக்கு கல்வி உதவித்தொகை வேண்டும்')).toBe('education');
  });
  it('detects women intent', () => {
    expect(detectIntent('maternity help for women')).toBe('women');
  });
  it('returns null for unknown text', () => {
    expect(detectIntent('xyz qqq')).toBe(null);
  });
});

describe('parsers', () => {
  it('parseAge', () => {
    expect(parseAge('I am 45 years old')).toBe(45);
    expect(parseAge('no number')).toBe(null);
    expect(parseAge('200')).toBe(null);
  });
  it('parseIncome handles lakhs', () => {
    expect(parseIncome('2 lakh')).toBe(200000);
    expect(parseIncome('50,000')).toBe(50000);
  });
  it('parseYesNo', () => {
    expect(parseYesNo('yes')).toBe(true);
    expect(parseYesNo('ஆம்')).toBe(true);
    expect(parseYesNo('no')).toBe(false);
    expect(parseYesNo('இல்லை')).toBe(false);
    expect(parseYesNo('maybe')).toBe(null);
  });
  it('parseAcres', () => {
    expect(parseAcres('1.5 acres')).toBe(1.5);
  });
  it('parseState', () => {
    const r = parseState('Tamil Nadu, Madurai');
    expect(r.state?.toLowerCase()).toBe('tamil nadu');
    expect(r.district?.toLowerCase()).toBe('madurai');
  });
});

describe('matchSchemes', () => {
  it('returns PM-KISAN for a farmer with land', () => {
    const matches = matchSchemes({
      intent: 'farmer',
      age: 40,
      state: 'Tamil Nadu',
      occupation: 'farmer',
      income: 80000,
      ownsLand: true,
      landAcres: 2,
    });
    const ids = matches.map((m) => m.scheme.schemeId);
    expect(ids).toContain('pmkisan');
  });

  it('excludes PM-KISAN when no land', () => {
    const matches = matchSchemes({
      intent: 'farmer',
      age: 40,
      state: 'Tamil Nadu',
      occupation: 'farmer',
      income: 80000,
      ownsLand: false,
    });
    const ids = matches.map((m) => m.scheme.schemeId);
    expect(ids).not.toContain('pmkisan');
  });

  it('returns NSAP for a 65-year-old low income', () => {
    const matches = matchSchemes({
      intent: 'health',
      age: 65,
      state: 'Kerala',
      income: 40000,
    });
    const ids = matches.map((m) => m.scheme.schemeId);
    expect(ids).toContain('nsap');
  });

  it('excludes NSAP for under-60', () => {
    const matches = matchSchemes({
      intent: 'health',
      age: 50,
      state: 'Kerala',
      income: 40000,
    });
    const ids = matches.map((m) => m.scheme.schemeId);
    expect(ids).not.toContain('nsap');
  });

  it('returns Tamil Nadu state schemes only for TN residents', () => {
    const matches = matchSchemes({
      intent: 'women',
      age: 25,
      state: 'Tamil Nadu',
      income: 50000,
    });
    const ids = matches.map((m) => m.scheme.schemeId);
    expect(ids).toContain('tn-free-bus');
  });

  it('excludes TN schemes for other states', () => {
    const matches = matchSchemes({
      intent: 'women',
      age: 25,
      state: 'Karnataka',
      income: 50000,
    });
    const ids = matches.map((m) => m.scheme.schemeId);
    expect(ids).not.toContain('tn-free-bus');
  });

  it('sorts by relevance score', () => {
    const matches = matchSchemes({
      intent: 'farmer',
      age: 40,
      state: 'Tamil Nadu',
      occupation: 'farmer',
      income: 80000,
      ownsLand: true,
      landAcres: 1,
    });
    expect(matches.length).toBeGreaterThan(0);
    for (let i = 1; i < matches.length; i++) {
      expect(matches[i - 1].matchScore).toBeGreaterThanOrEqual(matches[i].matchScore);
    }
  });

  it('returns empty for a profile with no signals', () => {
    expect(matchSchemes({})).toEqual([]);
  });
});
