import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

export type SupportedLang = 'ta' | 'en' | 'ml' | 'hi' | 'te';

export const LOCALE_MAP: Record<SupportedLang, string> = {
  ta: 'ta-IN',
  en: 'en-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export const SUGGESTED_AZURE_VOICES: Record<SupportedLang, string> = {
  ta: 'ta-IN-PallaviNeural',
  en: 'en-IN-NeerjaNeural',
  ml: 'ml-IN-SobhanaNeural',
  hi: 'hi-IN-SwaraNeural',
  te: 'te-IN-ShrutiNeural',
};

export interface SpeechEnv {
  AZURE_SPEECH_KEY?: string;
  AZURE_SPEECH_REGION?: string;
  GOOGLE_SPEECH_API_KEY?: string;
}

export interface AzureVoiceEntry {
  ShortName: string;
  Locale: string;
  VoiceType?: string;
  Status?: string;
}

interface AzureVoiceCache {
  cacheKey: string;
  fetchedAt: number;
  voices: Record<SupportedLang, string | null>;
  authError: string | null;
}

const VOICE_CACHE_TTL_MS = 10 * 60 * 1000;
let azureVoiceCache: AzureVoiceCache | null = null;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function isSupportedLang(v: unknown): v is SupportedLang {
  return v === 'ta' || v === 'en' || v === 'ml' || v === 'hi' || v === 'te';
}

export function resolveConfiguredProvider(env: SpeechEnv): 'azure' | 'google' | null {
  if (env.AZURE_SPEECH_KEY?.trim() && env.AZURE_SPEECH_REGION?.trim()) return 'azure';
  if (env.GOOGLE_SPEECH_API_KEY?.trim()) return 'google';
  return null;
}

/**
 * Pick a verified Azure voice for `lang` from Azure's live voices list.
 * Prefers the recommended Neural voice if available, otherwise falls back
 * to another Neural voice in the exact same locale.
 */
export function pickAzureVoiceFromList(
  list: AzureVoiceEntry[],
  lang: SupportedLang,
): string | null {
  const locale = LOCALE_MAP[lang].toLowerCase();
  const preferred = SUGGESTED_AZURE_VOICES[lang];
  const sameLocale = list.filter((v) => v.Locale?.toLowerCase() === locale);
  if (sameLocale.length === 0) return null;

  const exactPreferred = sameLocale.find((v) => v.ShortName === preferred);
  if (exactPreferred) return exactPreferred.ShortName;

  const neural = sameLocale.find((v) => v.VoiceType?.toLowerCase() === 'neural');
  return (neural ?? sameLocale[0]).ShortName;
}

export function buildAzureSsml(text: string, lang: SupportedLang, voiceName: string): string {
  const locale = LOCALE_MAP[lang];
  return `<speak version='1.0' xml:lang='${locale}'><voice xml:lang='${locale}' name='${voiceName}'>${escapeXml(text)}</voice></speak>`;
}

async function getVerifiedAzureVoices(
  key: string,
  region: string,
): Promise<{ voices: Record<SupportedLang, string | null>; authError: string | null }> {
  const cacheKey = `${region}:${key.length}`;
  if (
    azureVoiceCache &&
    azureVoiceCache.cacheKey === cacheKey &&
    Date.now() - azureVoiceCache.fetchedAt < VOICE_CACHE_TTL_MS
  ) {
    return { voices: azureVoiceCache.voices, authError: azureVoiceCache.authError };
  }

  const emptyVoices: Record<SupportedLang, string | null> = {
    ta: null,
    en: null,
    ml: null,
    hi: null,
    te: null,
  };

  try {
    const res = await fetch(
      `https://${region}.tts.speech.microsoft.com/cognitiveservices/voices/list`,
      {
        method: 'GET',
        headers: {
          'Ocp-Apim-Subscription-Key': key,
        },
      },
    );
    if (res.status === 401 || res.status === 403) {
      const authError = `Azure Speech authentication failed (HTTP ${res.status}). Check AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.`;
      azureVoiceCache = { cacheKey, fetchedAt: Date.now(), voices: emptyVoices, authError };
      return { voices: emptyVoices, authError };
    }
    if (!res.ok) {
      const authError = `Azure voice list request failed (HTTP ${res.status}).`;
      return { voices: emptyVoices, authError };
    }

    const list = (await res.json()) as AzureVoiceEntry[];
    const voices: Record<SupportedLang, string | null> = {
      ta: pickAzureVoiceFromList(list, 'ta'),
      en: pickAzureVoiceFromList(list, 'en'),
      ml: pickAzureVoiceFromList(list, 'ml'),
      hi: pickAzureVoiceFromList(list, 'hi'),
      te: pickAzureVoiceFromList(list, 'te'),
    };
    azureVoiceCache = { cacheKey, fetchedAt: Date.now(), voices, authError: null };
    return { voices, authError: null };
  } catch (err) {
    return {
      voices: emptyVoices,
      authError: err instanceof Error ? err.message : 'Unable to reach Azure Speech service.',
    };
  }
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > 12 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function synthesizeAzure(
  text: string,
  lang: SupportedLang,
  key: string,
  region: string,
): Promise<{ audio?: Buffer; errorStatus?: number; errorCode?: string; errorMessage?: string }> {
  const { voices, authError } = await getVerifiedAzureVoices(key, region);
  if (authError) {
    return {
      errorStatus: 401,
      errorCode: 'AZURE_AUTH_FAILED',
      errorMessage: authError,
    };
  }
  const voiceName = voices[lang];
  if (!voiceName) {
    return {
      errorStatus: 422,
      errorCode: 'AZURE_VOICE_UNAVAILABLE',
      errorMessage: `No Azure Neural voice found for ${LOCALE_MAP[lang]} in region ${region}.`,
    };
  }

  const ssml = buildAzureSsml(text, lang, voiceName);
  const res = await fetch(
    `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
    {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'Schemify-Voice',
      },
      body: ssml,
    },
  );
  if (res.status === 401 || res.status === 403) {
    return {
      errorStatus: 401,
      errorCode: 'AZURE_AUTH_FAILED',
      errorMessage: `Azure TTS authentication failed (HTTP ${res.status}).`,
    };
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    return {
      errorStatus: 502,
      errorCode: 'TTS_SYNTHESIS_FAILED',
      errorMessage: `Azure TTS error (${res.status}): ${detail}`,
    };
  }
  const ab = await res.arrayBuffer();
  return { audio: Buffer.from(ab) };
}

async function recognizeAzure(
  audioBase64: string,
  lang: SupportedLang,
  key: string,
  region: string,
): Promise<{ transcript?: string; errorStatus?: number; errorCode?: string; errorMessage?: string }> {
  const locale = LOCALE_MAP[lang];
  const audioBuffer = Buffer.from(audioBase64, 'base64');
  const res = await fetch(
    `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${encodeURIComponent(locale)}&format=detailed`,
    {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        Accept: 'application/json',
      },
      body: audioBuffer,
    },
  );
  if (res.status === 401 || res.status === 403) {
    return {
      errorStatus: 401,
      errorCode: 'AZURE_AUTH_FAILED',
      errorMessage: `Azure STT authentication failed (HTTP ${res.status}).`,
    };
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    return {
      errorStatus: 502,
      errorCode: 'STT_RECOGNITION_FAILED',
      errorMessage: `Azure STT error (${res.status}): ${detail}`,
    };
  }

  const json = (await res.json()) as {
    RecognitionStatus?: string;
    DisplayText?: string;
    NBest?: { Display?: string; Lexical?: string }[];
  };
  if (json.RecognitionStatus === 'NoMatch' || json.RecognitionStatus === 'InitialSilenceTimeout') {
    return { transcript: '' };
  }
  const transcript = (json.DisplayText || json.NBest?.[0]?.Display || '').trim();
  return { transcript };
}

async function synthesizeGoogle(
  text: string,
  lang: SupportedLang,
  apiKey: string,
): Promise<Buffer> {
  const locale = LOCALE_MAP[lang];
  const res = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: locale, ssmlGender: 'FEMALE' },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 0.96 },
      }),
    },
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Google TTS error (${res.status}): ${detail}`);
  }
  const json = (await res.json()) as { audioContent?: string };
  if (!json.audioContent) {
    throw new Error('Google TTS returned empty audioContent');
  }
  return Buffer.from(json.audioContent, 'base64');
}

async function recognizeGoogle(
  audioBase64: string,
  mimeType: string,
  lang: SupportedLang,
  apiKey: string,
): Promise<string> {
  const encoding = mimeType.includes('webm')
    ? 'WEBM_OPUS'
    : mimeType.includes('ogg')
      ? 'OGG_OPUS'
      : 'LINEAR16';
  const res = await fetch(
    `https://speech.googleapis.com/v1/speech:recognize?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        config: {
          encoding,
          languageCode: LOCALE_MAP[lang],
          enableAutomaticPunctuation: true,
        },
        audio: { content: audioBase64 },
      }),
    },
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Google STT error (${res.status}): ${detail}`);
  }
  const json = (await res.json()) as {
    results?: { alternatives?: { transcript?: string }[] }[];
  };
  return (json.results ?? [])
    .map((r) => r.alternatives?.[0]?.transcript ?? '')
    .filter(Boolean)
    .join(' ')
    .trim();
}

export function createSpeechHandlers(env: SpeechEnv) {
  return {
    async handleCapabilities(req: IncomingMessage, res: ServerResponse) {
      if (req.method !== 'GET') {
        return sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
      }
      const provider = resolveConfiguredProvider(env);
      if (provider === 'azure') {
        const { voices, authError } = await getVerifiedAzureVoices(
          env.AZURE_SPEECH_KEY!.trim(),
          env.AZURE_SPEECH_REGION!.trim(),
        );
        const anyVoice = Object.values(voices).some(Boolean);
        return sendJson(res, 200, {
          provider: 'azure',
          ttsSupported: !authError && anyVoice,
          sttSupported: !authError,
          languages: Object.values(LOCALE_MAP),
          verifiedVoices: voices,
          authError,
          missingConfigHint: authError,
        });
      }

      if (provider === 'google') {
        return sendJson(res, 200, {
          provider: 'google',
          ttsSupported: true,
          sttSupported: true,
          languages: Object.values(LOCALE_MAP),
          verifiedVoices: null,
          authError: null,
          missingConfigHint: null,
        });
      }

      return sendJson(res, 200, {
        provider: null,
        ttsSupported: false,
        sttSupported: false,
        languages: Object.values(LOCALE_MAP),
        verifiedVoices: null,
        authError: null,
        missingConfigHint:
          'Configure AZURE_SPEECH_KEY and AZURE_SPEECH_REGION in .env (server-side) for Tamil, Malayalam, Telugu, Hindi, and English Azure Neural TTS & STT.',
      });
    },

    async handleTts(req: IncomingMessage, res: ServerResponse) {
      if (req.method !== 'POST') {
        return sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
      }
      const provider = resolveConfiguredProvider(env);
      if (!provider) {
        return sendJson(res, 503, {
          error: 'TTS_PROVIDER_NOT_CONFIGURED',
          message:
            'Missing AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (or GOOGLE_SPEECH_API_KEY) in server environment.',
        });
      }
      try {
        const body = await readJsonBody(req);
        const text = typeof body.text === 'string' ? body.text.trim() : '';
        const lang = body.lang;
        if (!text || !isSupportedLang(lang)) {
          return sendJson(res, 400, { error: 'INVALID_REQUEST' });
        }

        if (provider === 'azure') {
          const result = await synthesizeAzure(
            text,
            lang,
            env.AZURE_SPEECH_KEY!.trim(),
            env.AZURE_SPEECH_REGION!.trim(),
          );
          if (!result.audio) {
            return sendJson(res, result.errorStatus ?? 502, {
              error: result.errorCode ?? 'TTS_SYNTHESIS_FAILED',
              message: result.errorMessage ?? 'Azure TTS failed.',
            });
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'no-store');
          res.end(result.audio);
          return;
        }

        const audio = await synthesizeGoogle(text, lang, env.GOOGLE_SPEECH_API_KEY!.trim());
        res.statusCode = 200;
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'no-store');
        res.end(audio);
      } catch (err) {
        sendJson(res, 502, {
          error: 'TTS_SYNTHESIS_FAILED',
          message: err instanceof Error ? err.message : 'Synthesis failed',
        });
      }
    },

    async handleStt(req: IncomingMessage, res: ServerResponse) {
      if (req.method !== 'POST') {
        return sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' });
      }
      const provider = resolveConfiguredProvider(env);
      if (!provider) {
        return sendJson(res, 503, {
          error: 'STT_PROVIDER_NOT_CONFIGURED',
          message:
            'Missing AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (or GOOGLE_SPEECH_API_KEY) in server environment.',
        });
      }
      try {
        const body = await readJsonBody(req);
        const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
        const mimeType = typeof body.mimeType === 'string' ? body.mimeType : 'audio/wav';
        const lang = body.lang;
        if (!audioBase64 || !isSupportedLang(lang)) {
          return sendJson(res, 400, { error: 'INVALID_REQUEST' });
        }

        if (provider === 'azure') {
          const result = await recognizeAzure(
            audioBase64,
            lang,
            env.AZURE_SPEECH_KEY!.trim(),
            env.AZURE_SPEECH_REGION!.trim(),
          );
          if (result.errorStatus) {
            return sendJson(res, result.errorStatus, {
              error: result.errorCode ?? 'STT_RECOGNITION_FAILED',
              message: result.errorMessage ?? 'Azure STT failed.',
            });
          }
          return sendJson(res, 200, { transcript: result.transcript ?? '' });
        }

        const transcript = await recognizeGoogle(
          audioBase64,
          mimeType,
          lang,
          env.GOOGLE_SPEECH_API_KEY!.trim(),
        );
        return sendJson(res, 200, { transcript });
      } catch (err) {
        sendJson(res, 502, {
          error: 'STT_RECOGNITION_FAILED',
          message: err instanceof Error ? err.message : 'Recognition failed',
        });
      }
    },
  };
}

export function resetAzureVoiceCacheForTests() {
  azureVoiceCache = null;
}

export function speechMiddlewarePlugin(env: SpeechEnv): Plugin {
  const handlers = createSpeechHandlers(env);
  const attach = (middlewares: {
    use: (
      path: string,
      handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void,
    ) => void;
  }) => {
    middlewares.use('/api/speech/capabilities', (req, res, next) => {
      if (req.method !== 'GET') return next();
      void handlers.handleCapabilities(req, res);
    });
    middlewares.use('/api/tts', (req, res, next) => {
      if (req.method !== 'POST') return next();
      void handlers.handleTts(req, res);
    });
    middlewares.use('/api/stt', (req, res, next) => {
      if (req.method !== 'POST') return next();
      void handlers.handleStt(req, res);
    });
  };

  return {
    name: 'schemify-speech-middleware',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}
