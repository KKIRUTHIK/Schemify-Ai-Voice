import { describe, it, expect } from 'vitest';
import { matchSchemes } from '@/lib/matching';
import {
  buildSteps,
  detectIntent,
  parseAge,
  parseIncome,
  parseYesNo,
  parseAcres,
  parseState,
  isSkipCommand,
} from '@/lib/conversation';
import { STRINGS } from '@/lib/i18n';
import {
  SPEECH_LANG_MAP,
  langCode,
  pcmSamplesToWavBytes,
  selectMatchingVoice,
  splitSpeechChunks,
} from '@/lib/speech';
import { schemeText, matchReasons } from '@/lib/schemeText';
import {
  buildAzureSsml,
  createSpeechHandlers,
  pickAzureVoiceFromList,
  resetAzureVoiceCacheForTests,
  resolveConfiguredProvider,
  SUGGESTED_AZURE_VOICES,
} from '../../../server/speechPlugin';
import type { Lang } from '@/types';

describe('detectIntent across 5 languages', () => {
  it('detects farmer intent in English and Tamil', () => {
    expect(detectIntent('I am a farmer looking for help')).toBe('farmer');
    expect(detectIntent('விவசாயி உதவி வேண்டும்')).toBe('farmer');
    expect(detectIntent('எனக்கு விவசாய உதவி வேண்டும்.')).toBe('farmer');
    expect(detectIntent('உழவர் திட்டம்')).toBe('farmer');
  });
  it('detects education intent in Tamil and Malayalam', () => {
    expect(detectIntent('எனக்கு கல்வி உதவித்தொகை வேண்டும்')).toBe('education');
    expect(detectIntent('വിദ്യാഭ്യാസം സ്കോളർഷിപ്പ് സഹായം')).toBe('education');
  });
  it('detects health intent in Hindi and Telugu', () => {
    expect(detectIntent('मुझे स्वास्थ्य और अस्पताल बीमा मदद चाहिए')).toBe('health');
    expect(detectIntent('నాకు ఆరోగ్య మరియు వైద్య సహాయం కావాలి')).toBe('health');
  });
  it('detects women intent', () => {
    expect(detectIntent('maternity help for women')).toBe('women');
  });
  it('returns null for unknown text', () => {
    expect(detectIntent('xyz qqq')).toBe(null);
  });
});

describe('parsers across 5 languages', () => {
  it('parseAge handles ASCII, Indic digits, and Tamil spoken words', () => {
    expect(parseAge('I am 45 years old')).toBe(45);
    expect(parseAge('मेरी उम्र ४५ साल है')).toBe(45);
    expect(parseAge('நாற்பத்தைந்து')).toBe(45);
    expect(parseAge('no number')).toBe(null);
    expect(parseAge('200')).toBe(null);
  });
  it('parseIncome handles lakhs, half-lakhs, and Tamil compound thousands', () => {
    expect(parseIncome('2 lakh')).toBe(200000);
    expect(parseIncome('1.5 lakh')).toBe(150000);
    expect(parseIncome('2 ലക്ഷം')).toBe(200000);
    expect(parseIncome('2 लाख')).toBe(200000);
    expect(parseIncome('2 లక్షలు')).toBe(200000);
    expect(parseIncome('ஒரு லட்சம்')).toBe(100000);
    expect(parseIncome('அரை லட்சம்')).toBe(50000);
    expect(parseIncome('ஐம்பதாயிரம்')).toBe(50000);
    expect(parseIncome('ഒരു ലക്ഷം')).toBe(100000);
    expect(parseIncome('एक लाख')).toBe(100000);
    expect(parseIncome('ఒక లక్ష')).toBe(100000);
    expect(parseIncome('50,000')).toBe(50000);
  });
  it('parseYesNo handles Tamil, English, Malayalam, Hindi, Telugu without false substring matches', () => {
    expect(parseYesNo('yes')).toBe(true);
    expect(parseYesNo('ஆம்')).toBe(true);
    expect(parseYesNo('ஆமாம்')).toBe(true);
    expect(parseYesNo('അതെ')).toBe(true);
    expect(parseYesNo('हाँ')).toBe(true);
    expect(parseYesNo('అవును')).toBe(true);

    expect(parseYesNo('no')).toBe(false);
    expect(parseYesNo('இல்லை')).toBe(false);
    expect(parseYesNo('கிடையாது')).toBe(false);
    expect(parseYesNo('ഇല്ല')).toBe(false);
    expect(parseYesNo('नहीं')).toBe(false);
    expect(parseYesNo('కాదు')).toBe(false);

    expect(parseYesNo('what')).toBe(null);
    expect(parseYesNo('maybe')).toBe(null);
  });
  it('isSkipCommand recognizes skip in all 5 languages', () => {
    expect(isSkipCommand('skip')).toBe(true);
    expect(isSkipCommand('தவிர்')).toBe(true);
    expect(isSkipCommand('ஸ்கிப்')).toBe(true);
    expect(isSkipCommand('ഒഴിവാക്കുക')).toBe(true);
    expect(isSkipCommand('छोड़ें')).toBe(true);
    expect(isSkipCommand('వదిలేయండి')).toBe(true);
  });
  it('parseAcres', () => {
    expect(parseAcres('1.5 acres')).toBe(1.5);
    expect(parseAcres('இரண்டு ஏக்கர்')).toBe(2);
  });
  it('parseState canonicalizes state names across scripts, reversed order, and TN districts', () => {
    const r = parseState('Tamil Nadu, Madurai');
    expect(r.state?.toLowerCase()).toBe('tamil nadu');
    expect(r.district?.toLowerCase()).toBe('madurai');

    const reversedTa = parseState('மதுரை, தமிழ்நாடு');
    expect(reversedTa.state).toBe('Tamil Nadu');
    expect(reversedTa.district).toBe('மதுரை');

    const districtOnly = parseState('மதுரை');
    expect(districtOnly.state).toBe('Tamil Nadu');
    expect(districtOnly.district).toBe('மதுரை');

    const hi = parseState('तमिलनाडु, मदुरै');
    expect(hi.state).toBe('Tamil Nadu');
    expect(hi.district).toBe('मदुरै');

    const ml = parseState('കേരളം, കൊച്ചി');
    expect(ml.state).toBe('Kerala');
    expect(ml.district).toBe('കൊച്ചി');
  });
});

describe('multilingual i18n and speech mapping', () => {
  const langs: Lang[] = ['ta', 'en', 'ml', 'hi', 'te'];

  it('maps all 5 languages to expected BCP-47 speech codes', () => {
    expect(SPEECH_LANG_MAP).toEqual({
      ta: 'ta-IN',
      en: 'en-IN',
      ml: 'ml-IN',
      hi: 'hi-IN',
      te: 'te-IN',
    });
    langs.forEach((l) => {
      expect(langCode(l)).toBe(SPEECH_LANG_MAP[l]);
    });
  });

  it('provides complete UI strings for all 5 languages', () => {
    langs.forEach((l) => {
      expect(STRINGS[l].askIntent.length).toBeGreaterThan(10);
      expect(STRINGS[l].matchedSchemesCount(2).length).toBeGreaterThan(3);
      expect(STRINGS[l].noVoiceForLang('Test').length).toBeGreaterThan(5);
    });
  });

  it('splits long Tamil and multilingual messages into chunks without losing any words', () => {
    langs.forEach((l) => {
      const full = STRINGS[l].askIntent;
      const chunks = splitSpeechChunks(full, 120);
      expect(chunks.length).toBeGreaterThanOrEqual(1);
      chunks.forEach((c) => expect(c.length).toBeLessThanOrEqual(120));
      expect(chunks.join(' ')).toBe(full.replace(/\s+/g, ' ').trim());
    });
  });

  it('selects matching language voices and never falls back silently to unrelated languages', () => {
    const sampleVoices = [
      { name: 'Microsoft Valluvar - Tamil (India)', lang: 'ta-IN' },
      { name: 'Microsoft Ravi - English (India)', lang: 'en-IN' },
      { name: 'Microsoft Kalpana - Hindi (India)', lang: 'hi-IN' },
    ];
    expect(selectMatchingVoice(sampleVoices, 'ta')).toEqual({
      hasVoice: true,
      voiceName: 'Microsoft Valluvar - Tamil (India)',
      voiceLang: 'ta-IN',
      langMatches: true,
    });
    expect(selectMatchingVoice(sampleVoices, 'hi').hasVoice).toBe(true);
    expect(selectMatchingVoice(sampleVoices, 'ml')).toEqual({
      hasVoice: false,
      voiceName: '',
      voiceLang: '',
      langMatches: false,
    });
    expect(selectMatchingVoice(sampleVoices, 'te').hasVoice).toBe(false);
  });

  it('resolves configured server-side cloud speech provider without exposing secrets', () => {
    expect(resolveConfiguredProvider({})).toBe(null);
    expect(
      resolveConfiguredProvider({
        AZURE_SPEECH_KEY: 'dummy',
        AZURE_SPEECH_REGION: 'centralindia',
      }),
    ).toBe('azure');
    expect(resolveConfiguredProvider({ GOOGLE_SPEECH_API_KEY: 'dummy' })).toBe('google');
  });

  it('verifies and picks Azure Neural voices per locale and builds valid SSML', () => {
    const azureList = [
      { ShortName: 'ta-IN-PallaviNeural', Locale: 'ta-IN', VoiceType: 'Neural' },
      { ShortName: 'en-IN-NeerjaNeural', Locale: 'en-IN', VoiceType: 'Neural' },
      { ShortName: 'ml-IN-SobhanaNeural', Locale: 'ml-IN', VoiceType: 'Neural' },
      { ShortName: 'hi-IN-SwaraNeural', Locale: 'hi-IN', VoiceType: 'Neural' },
      { ShortName: 'te-IN-MohanNeural', Locale: 'te-IN', VoiceType: 'Neural' },
    ];
    expect(pickAzureVoiceFromList(azureList, 'ta')).toBe(SUGGESTED_AZURE_VOICES.ta);
    expect(pickAzureVoiceFromList(azureList, 'en')).toBe(SUGGESTED_AZURE_VOICES.en);
    expect(pickAzureVoiceFromList(azureList, 'ml')).toBe(SUGGESTED_AZURE_VOICES.ml);
    expect(pickAzureVoiceFromList(azureList, 'hi')).toBe(SUGGESTED_AZURE_VOICES.hi);
    // Falls back to another Neural voice in the exact same locale if preferred voice isn't listed.
    expect(pickAzureVoiceFromList(azureList, 'te')).toBe('te-IN-MohanNeural');

    const ssml = buildAzureSsml('வணக்கம் & நன்றி', 'ta', 'ta-IN-PallaviNeural');
    expect(ssml).toContain("xml:lang='ta-IN'");
    expect(ssml).toContain("name='ta-IN-PallaviNeural'");
    expect(ssml).toContain('வணக்கம் &amp; நன்றி');
  });

  it('encodes 16kHz 16-bit mono PCM WAV bytes properly for Azure STT', () => {
    const samples = new Float32Array([0, 0.5, -0.5, 1, -1]);
    const wav = pcmSamplesToWavBytes(samples, 16000);
    expect(wav.length).toBe(44 + samples.length * 2);
    expect(String.fromCharCode(...wav.slice(0, 4))).toBe('RIFF');
    expect(String.fromCharCode(...wav.slice(8, 12))).toBe('WAVE');
    expect(String.fromCharCode(...wav.slice(36, 40))).toBe('data');
  });

  it('reports missing Azure credentials cleanly from speech middleware handlers', async () => {
    resetAzureVoiceCacheForTests();
    const handlers = createSpeechHandlers({});

    const createMockRes = () => {
      let status = 200;
      let body = '';
      const headers: Record<string, string> = {};
      return {
        res: {
          set statusCode(v: number) {
            status = v;
          },
          get statusCode() {
            return status;
          },
          setHeader(k: string, v: string) {
            headers[k.toLowerCase()] = v;
          },
          end(chunk?: unknown) {
            body = chunk ? String(chunk) : '';
          },
        } as unknown as import('node:http').ServerResponse,
        read: () => ({ status, headers, json: JSON.parse(body) as Record<string, unknown> }),
      };
    };

    const capsMock = createMockRes();
    await handlers.handleCapabilities(
      { method: 'GET' } as import('node:http').IncomingMessage,
      capsMock.res,
    );
    const caps = capsMock.read();
    expect(caps.status).toBe(200);
    expect(caps.json.provider).toBe(null);
    expect(caps.json.ttsSupported).toBe(false);
    expect(caps.json.sttSupported).toBe(false);
    expect(String(caps.json.missingConfigHint)).toContain('AZURE_SPEECH_KEY');

    const ttsMock = createMockRes();
    await handlers.handleTts(
      { method: 'POST' } as import('node:http').IncomingMessage,
      ttsMock.res,
    );
    expect(ttsMock.read().status).toBe(503);
    expect(ttsMock.read().json.error).toBe('TTS_PROVIDER_NOT_CONFIGURED');

    const sttMock = createMockRes();
    await handlers.handleStt(
      { method: 'POST' } as import('node:http').IncomingMessage,
      sttMock.res,
    );
    expect(sttMock.read().status).toBe(503);
    expect(sttMock.read().json.error).toBe('STT_PROVIDER_NOT_CONFIGURED');
  });
});

describe('matchSchemes and localized scheme text', () => {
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

    const pmkisan = matches.find((m) => m.scheme.schemeId === 'pmkisan')!;
    (['ta', 'en', 'ml', 'hi', 'te'] as Lang[]).forEach((l) => {
      expect(matchReasons(pmkisan, l).length).toBeGreaterThan(0);
      expect(schemeText(pmkisan.scheme, l).schemeName.length).toBeGreaterThan(0);
    });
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

  it('returns Tamil Nadu state schemes even when state is spoken in Hindi/Tamil', () => {
    const matches = matchSchemes({
      intent: 'women',
      age: 25,
      state: 'तमिलनाडु',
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

  it('completes full profile discovery across all 5 languages', () => {
    const scenarios: {
      lang: Lang;
      intent: string;
      age: string;
      state: string;
      occupation: string;
      income: string;
      land: string;
      acres: string;
      confirm: string;
    }[] = [
      {
        lang: 'ta',
        intent: 'விவசாயி உதவி வேண்டும்',
        age: '42',
        state: 'தமிழ்நாடு, மதுரை',
        occupation: 'விவசாயி',
        income: '1 லட்சம்',
        land: 'ஆம்',
        acres: '2',
        confirm: 'ஆம்',
      },
      {
        lang: 'en',
        intent: 'farmer assistance',
        age: '42',
        state: 'Tamil Nadu, Madurai',
        occupation: 'farmer',
        income: '1 lakh',
        land: 'yes',
        acres: '2',
        confirm: 'yes',
      },
      {
        lang: 'ml',
        intent: 'കർഷക സഹായം',
        age: '42',
        state: 'തമിഴ്നാട്, മധുര',
        occupation: 'കർഷകൻ',
        income: '1 ലക്ഷം',
        land: 'അതെ',
        acres: '2',
        confirm: 'അതെ',
      },
      {
        lang: 'hi',
        intent: 'किसान सहायता',
        age: '42',
        state: 'तमिलनाडु, मदुरै',
        occupation: 'किसान',
        income: '1 लाख',
        land: 'हाँ',
        acres: '2',
        confirm: 'हाँ',
      },
      {
        lang: 'te',
        intent: 'రైతు సహాయం',
        age: '42',
        state: 'తమిళనాడు, మధురై',
        occupation: 'రైతు',
        income: '1 లక్ష',
        land: 'అవును',
        acres: '2',
        confirm: 'అవును',
      },
    ];

    scenarios.forEach((sc) => {
      const intent = detectIntent(sc.intent) ?? 'other';
      const steps = buildSteps(intent);
      expect(steps.map((s) => s.id)).toContain('land');
      const parsedState = parseState(sc.state);
      const matches = matchSchemes({
        intent,
        age: parseAge(sc.age) ?? undefined,
        state: parsedState.state,
        district: parsedState.district,
        occupation: sc.occupation,
        income: parseIncome(sc.income) ?? undefined,
        ownsLand: parseYesNo(sc.land) ?? undefined,
        landAcres: parseAcres(sc.acres) ?? undefined,
      });
      expect(parseYesNo(sc.confirm)).toBe(true);
      expect(matches.map((m) => m.scheme.schemeId)).toContain('pmkisan');
      expect(matchReasons(matches[0], sc.lang).length).toBeGreaterThan(0);
    });
  });
});
