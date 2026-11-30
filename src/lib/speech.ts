import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '@/types';

// Minimal typings for the Web Speech API (not in TS DOM lib by default).
interface SpeechRecognitionResultLike {
  0: { transcript: string };
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: { length: number; [i: number]: SpeechRecognitionResultLike };
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onspeechstart?: (() => void) | null;
  onspeechend?: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export type PlaybackState =
  | 'idle'
  | 'speaking'
  | 'finished'
  | 'replaying'
  | 'stopped'
  | 'error';

export interface BackendSpeechCapabilities {
  provider: 'azure' | 'google' | null;
  ttsSupported: boolean;
  sttSupported: boolean;
  languages: string[];
  verifiedVoices?: Record<Lang, string | null> | null;
  authError?: string | null;
  missingConfigHint: string | null;
}

export const SPEECH_LANG_MAP: Record<Lang, string> = {
  ta: 'ta-IN',
  en: 'en-IN',
  ml: 'ml-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export const NO_SPEECH_TIMEOUT_MS = 10000;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function langCode(lang: Lang): string {
  return SPEECH_LANG_MAP[lang];
}

export interface VoiceInfo {
  hasVoice: boolean;
  voiceName: string;
  voiceLang: string;
  langMatches: boolean;
}

export interface VoiceLike {
  name: string;
  lang: string;
}

/**
 * Encode Float32 PCM samples [-1, 1] into a standard 16-bit mono PCM RIFF/WAV byte array.
 */
export function pcmSamplesToWavBytes(
  samples: Float32Array,
  sampleRate = 16000,
): Uint8Array {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

async function blobToWav16kBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const targetRate = 16000;
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offline = new OfflineAudioContext(1, frameCount, targetRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    const channelData = rendered.getChannelData(0);
    const wavBytes = pcmSamplesToWavBytes(channelData, targetRate);

    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < wavBytes.length; i += chunkSize) {
      binary += String.fromCharCode(...wavBytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  } finally {
    await ctx.close().catch(() => {});
  }
}

/**
 * Select a matching voice strictly for `lang`.
 * Prefers Natural / Neural / Google voices when multiple voices match `lang`.
 * Never falls back silently to an unrelated language voice.
 */
export function selectMatchingVoice(voices: VoiceLike[], lang: Lang): VoiceInfo {
  if (voices.length === 0) {
    return { hasVoice: false, voiceName: '', voiceLang: '', langMatches: false };
  }
  const code = langCode(lang).toLowerCase();
  const exactMatches = voices.filter(
    (vc) => vc.lang?.toLowerCase().replace('_', '-') === code,
  );
  const familyMatches =
    exactMatches.length > 0
      ? exactMatches
      : voices.filter((vc) => vc.lang?.toLowerCase().split(/[-_]/)[0] === lang);

  if (familyMatches.length === 0) {
    return { hasVoice: false, voiceName: '', voiceLang: '', langMatches: false };
  }

  const preferred =
    familyMatches.find((vc) => /natural|neural|google/i.test(vc.name)) ?? familyMatches[0];

  return {
    hasVoice: true,
    voiceName: preferred.name,
    voiceLang: preferred.lang,
    langMatches: true,
  };
}

/**
 * Split long utterances into sentence/clause chunks <= maxLen characters
 * so Chromium SpeechSynthesis does not truncate or stall mid-message,
 * while preserving every word and punctuation mark in exact order.
 */
export function splitSpeechChunks(text: string, maxLen = 130): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  const sentences = clean.split(/(?<=[.?!।])\s+/).filter(Boolean);

  const pushWrapped = (segment: string) => {
    if (segment.length <= maxLen) {
      chunks.push(segment);
      return;
    }
    const words = segment.split(' ');
    let current = '';
    for (const w of words) {
      if (!current) {
        current = w;
      } else if (current.length + 1 + w.length <= maxLen) {
        current += ` ${w}`;
      } else {
        chunks.push(current);
        current = w;
      }
    }
    if (current) chunks.push(current);
  };

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence);
      continue;
    }
    const clauses = sentence.split(/(?<=[,;:])\s+/).filter(Boolean);
    let buf = '';
    for (const clause of clauses) {
      if (!buf) {
        if (clause.length <= maxLen) {
          buf = clause;
        } else {
          pushWrapped(clause);
        }
      } else if (buf.length + 1 + clause.length <= maxLen) {
        buf += ` ${clause}`;
      } else {
        chunks.push(buf);
        if (clause.length <= maxLen) {
          buf = clause;
        } else {
          buf = '';
          pushWrapped(clause);
        }
      }
    }
    if (buf) chunks.push(buf);
  }

  return chunks;
}

function waitForVoicesForLang(
  lang: Lang,
  timeoutMs = 1500,
): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSynthesisSupported()) return Promise.resolve([]);
  const initial = window.speechSynthesis.getVoices();
  // Only return immediately if a voice for `lang` is already available;
  // browsers like Edge populate offline English voices before online regional voices arrive via `voiceschanged`.
  if (initial.length > 0 && selectMatchingVoice(initial, lang).hasVoice) {
    return Promise.resolve(initial);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
      resolve(window.speechSynthesis.getVoices());
    };
    const onVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0 && selectMatchingVoice(list, lang).hasVoice) {
        finish();
      }
    };
    const timer = window.setTimeout(finish, timeoutMs);
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
  });
}

export function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) {
      setVoicesLoaded(true);
      return;
    }
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      voicesRef.current = list;
      setVoices(list);
      if (list.length > 0) setVoicesLoaded(true);
    };
    load();
    const timer = window.setTimeout(() => setVoicesLoaded(true), 1500);
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.('voiceschanged', load);
    };
  }, []);

  const pickVoice = useCallback((lang: Lang): VoiceInfo => {
    const currentVoices =
      voicesRef.current.length > 0
        ? voicesRef.current
        : isSpeechSynthesisSupported()
          ? window.speechSynthesis.getVoices()
          : [];
    return selectMatchingVoice(currentVoices, lang);
  }, []);

  return useMemo(
    () => ({ voices, voicesLoaded, pickVoice }),
    [voices, voicesLoaded, pickVoice],
  );
}

export function useSpeech(lang: Lang) {
  const { voicesLoaded, pickVoice } = useVoices();
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [backendCapabilities, setBackendCapabilities] =
    useState<BackendSpeechCapabilities | null>(null);
  const [capabilitiesLoaded, setCapabilitiesLoaded] = useState(false);

  const lastUtteranceRef = useRef<string>('');
  const utteranceIdRef = useRef<number>(0);
  // Hold strong ref to active utterance to prevent Chromium GC cutoff.
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Cache synthesized cloud audio object URLs so Replay sends zero extra API requests.
  const ttsAudioCacheRef = useRef<Map<string, string>>(new Map());
  const fetchAbortRef = useRef<AbortController | null>(null);
  const speakDelayTimerRef = useRef<number | null>(null);

  const langRef = useRef<Lang>(lang);
  langRef.current = lang;
  const mutedRef = useRef<boolean>(muted);
  mutedRef.current = muted;
  const backendCapsRef = useRef<BackendSpeechCapabilities | null>(null);
  backendCapsRef.current = backendCapabilities;

  const browserTtsSupported = isSpeechSynthesisSupported();
  const speaking = playbackState === 'speaking' || playbackState === 'replaying';

  // Probe server-side cloud speech capabilities (no secrets exposed).
  useEffect(() => {
    let active = true;
    fetch('/api/speech/capabilities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BackendSpeechCapabilities | null) => {
        if (!active) return;
        if (data && typeof data.ttsSupported === 'boolean') {
          setBackendCapabilities(data);
        }
        setCapabilitiesLoaded(true);
      })
      .catch(() => {
        if (active) setCapabilitiesLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const clearSpeakDelay = useCallback(() => {
    if (speakDelayTimerRef.current != null) {
      window.clearTimeout(speakDelayTimerRef.current);
      speakDelayTimerRef.current = null;
    }
  }, []);

  const cleanupAudio = useCallback(() => {
    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const stopInternal = useCallback(
    (nextState: PlaybackState) => {
      utteranceIdRef.current += 1;
      clearSpeakDelay();
      activeUtteranceRef.current = null;
      cleanupAudio();
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
      setPlaybackState(nextState);
    },
    [clearSpeakDelay, cleanupAudio],
  );

  const cancel = useCallback(() => {
    stopInternal('stopped');
  }, [stopInternal]);

  const resetPlayback = useCallback(() => {
    stopInternal('idle');
    setActiveMessageId(null);
    setPlaybackError(null);
  }, [stopInternal]);

  const speak = useCallback(
    (
      text: string,
      opts?: {
        messageId?: string;
        mode?: 'speak' | 'replay';
        onEnd?: () => void;
        force?: boolean;
        lang?: Lang;
      },
    ) => {
      const targetLang = opts?.lang ?? langRef.current;
      const clean = text.trim();
      if (!clean) {
        opts?.onEnd?.();
        return;
      }
      lastUtteranceRef.current = clean;
      if (!opts?.force && mutedRef.current) {
        opts?.onEnd?.();
        return;
      }

      const activeState: PlaybackState =
        opts?.mode === 'replay' ? 'replaying' : 'speaking';

      utteranceIdRef.current += 1;
      const myId = utteranceIdRef.current;
      clearSpeakDelay();
      cleanupAudio();

      const wasBrowserSpeaking =
        isSpeechSynthesisSupported() &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending);
      if (wasBrowserSpeaking) {
        window.speechSynthesis.cancel();
      }
      activeUtteranceRef.current = null;

      setPlaybackError(null);
      if (opts?.messageId !== undefined) {
        setActiveMessageId(opts.messageId);
      }

      const playAudioUrl = async (url: string) => {
        if (myId !== utteranceIdRef.current) return;
        const audio = new Audio(url);
        audio.currentTime = 0;
        audioRef.current = audio;

        audio.onended = () => {
          if (myId !== utteranceIdRef.current) return;
          cleanupAudio();
          setPlaybackState('finished');
          opts?.onEnd?.();
        };
        audio.onerror = () => {
          if (myId !== utteranceIdRef.current) return;
          cleanupAudio();
          setPlaybackError('CLOUD_TTS_PLAYBACK_ERROR');
          setPlaybackState('error');
          opts?.onEnd?.();
        };

        await audio.play();
      };

      const playViaCloudBackend = async () => {
        const cacheKey = `${targetLang}:${clean}`;
        const cachedUrl = ttsAudioCacheRef.current.get(cacheKey);
        if (cachedUrl) {
          setPlaybackState(activeState);
          await playAudioUrl(cachedUrl);
          return;
        }

        const controller = new AbortController();
        fetchAbortRef.current = controller;
        try {
          setPlaybackState(activeState);
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: clean, lang: targetLang }),
            signal: controller.signal,
          });
          if (myId !== utteranceIdRef.current) return;
          if (!res.ok) {
            const errJson = (await res.json().catch(() => null)) as
              | { error?: string; message?: string }
              | null;
            throw new Error(errJson?.error || `HTTP_${res.status}`);
          }
          const blob = await res.blob();
          if (myId !== utteranceIdRef.current) return;

          const url = URL.createObjectURL(blob);
          ttsAudioCacheRef.current.set(cacheKey, url);
          await playAudioUrl(url);
        } catch (err) {
          if (myId !== utteranceIdRef.current) return;
          if ((err as { name?: string })?.name === 'AbortError') return;
          cleanupAudio();
          setPlaybackError(err instanceof Error ? err.message : 'CLOUD_TTS_FAILED');
          setPlaybackState('error');
          opts?.onEnd?.();
        }
      };

      const startPlayback = async () => {
        const availableVoices = await waitForVoicesForLang(targetLang, 1500);
        if (myId !== utteranceIdRef.current) return;

        const info = selectMatchingVoice(availableVoices, targetLang);
        const caps = backendCapsRef.current;
        const cloudSupportedForLang =
          Boolean(caps?.ttsSupported) &&
          (!caps?.verifiedVoices || Boolean(caps.verifiedVoices[targetLang]));

        // 1. Prefer matching native browser/OS voice when available (preserves English & Hindi).
        // 2. If browser lacks a matching voice for `targetLang`, use verified cloud TTS (Azure / Google).
        // 3. Never silently read Tamil/Malayalam/Telugu using an English or Hindi voice.
        if (availableVoices.length > 0 && !info.hasVoice) {
          if (cloudSupportedForLang) {
            await playViaCloudBackend();
            return;
          }
          activeUtteranceRef.current = null;
          setPlaybackError(caps?.authError ? 'AZURE_AUTH_FAILED' : 'VOICE_UNAVAILABLE');
          setPlaybackState('error');
          opts?.onEnd?.();
          return;
        }

        if (!isSpeechSynthesisSupported()) {
          if (cloudSupportedForLang) {
            await playViaCloudBackend();
            return;
          }
          setPlaybackError('TTS_UNSUPPORTED');
          setPlaybackState('error');
          opts?.onEnd?.();
          return;
        }

        const chunks = splitSpeechChunks(clean);
        if (chunks.length === 0) {
          setPlaybackState('finished');
          opts?.onEnd?.();
          return;
        }

        const matchedVoiceObj = info.hasVoice
          ? availableVoices.find(
              (vv) => vv.name === info.voiceName && vv.lang === info.voiceLang,
            ) ?? null
          : null;

        const speakChunk = (index: number) => {
          if (myId !== utteranceIdRef.current) return;
          if (index >= chunks.length) {
            activeUtteranceRef.current = null;
            setPlaybackState('finished');
            opts?.onEnd?.();
            return;
          }

          const utter = new SpeechSynthesisUtterance(chunks[index]);
          utter.lang = langCode(targetLang);
          if (matchedVoiceObj) {
            utter.voice = matchedVoiceObj;
          }
          utter.rate = 0.96;
          utter.pitch = 1;

          utter.onstart = () => {
            if (myId === utteranceIdRef.current) {
              setPlaybackState(activeState);
            }
          };
          utter.onend = () => {
            if (myId !== utteranceIdRef.current) return;
            speakChunk(index + 1);
          };
          utter.onerror = (ev) => {
            if (myId !== utteranceIdRef.current) return;
            const errName = (ev as unknown as { error?: string })?.error;
            if (errName === 'canceled' || errName === 'interrupted') {
              activeUtteranceRef.current = null;
              return;
            }
            activeUtteranceRef.current = null;
            setPlaybackError(errName || 'SPEECH_ERROR');
            setPlaybackState('error');
            opts?.onEnd?.();
          };

          activeUtteranceRef.current = utter;
          setPlaybackState(activeState);
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
          window.speechSynthesis.speak(utter);
        };

        speakChunk(0);
      };

      // Chromium cancels newly queued utterances if cancel() & speak() happen in the same tick.
      if (wasBrowserSpeaking) {
        speakDelayTimerRef.current = window.setTimeout(() => {
          speakDelayTimerRef.current = null;
          void startPlayback();
        }, 65);
      } else {
        void startPlayback();
      }
    },
    [clearSpeakDelay, cleanupAudio],
  );

  const repeat = useCallback(
    (onEnd?: () => void, overrideText?: string, overrideLang?: Lang, messageId?: string) => {
      const target = overrideText ?? lastUtteranceRef.current;
      if (target) {
        speak(target, {
          messageId,
          mode: 'replay',
          onEnd,
          force: true,
          lang: overrideLang,
        });
      }
    },
    [speak],
  );

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      if (next) {
        stopInternal('stopped');
      }
      return next;
    });
  }, [stopInternal]);

  // Clean up speech synthesis, active audio, and cached blob URLs on unmount.
  useEffect(() => {
    const cache = ttsAudioCacheRef.current;
    return () => {
      utteranceIdRef.current += 1;
      clearSpeakDelay();
      activeUtteranceRef.current = null;
      cleanupAudio();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearSpeakDelay, cleanupAudio]);

  return useMemo(
    () => ({
      speak,
      cancel,
      repeat,
      resetPlayback,
      speaking,
      playbackState,
      activeMessageId,
      playbackError,
      muted,
      setMuted,
      toggleMute,
      pickVoice,
      voicesLoaded,
      backendCapabilities,
      capabilitiesLoaded,
      supported: browserTtsSupported || Boolean(backendCapabilities?.ttsSupported),
      browserTtsSupported,
    }),
    [
      speak,
      cancel,
      repeat,
      resetPlayback,
      speaking,
      playbackState,
      activeMessageId,
      playbackError,
      muted,
      toggleMute,
      pickVoice,
      voicesLoaded,
      backendCapabilities,
      capabilitiesLoaded,
      browserTtsSupported,
    ],
  );
}

export function useSpeechRecognition(
  lang: Lang,
  backendCapabilities: BackendSpeechCapabilities | null = null,
) {
  const [listening, setListening] = useState(false);
  const [userSpeaking, setUserSpeaking] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recogRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaAudioCtxRef = useRef<AudioContext | null>(null);
  const vadRafRef = useRef<number | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const finalRef = useRef<((text: string) => void) | null>(null);
  const sessionIdRef = useRef<number>(0);
  const explicitStartRef = useRef<boolean>(false);
  const manualStopRef = useRef<boolean>(false);
  const gotSpeechRef = useRef<boolean>(false);
  const errorEmittedRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<number | null>(null);

  const browserSttSupported = isSpeechRecognitionSupported();
  const backendProvider = backendCapabilities?.provider ?? null;
  const backendSttSupported = Boolean(backendCapabilities?.sttSupported);
  const canRecordAudio =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  // Preserve browser SpeechRecognition for English & Hindi; prefer Azure STT for Tamil, Malayalam, Telugu when configured.
  const preferBackendForLang =
    (lang === 'ta' || lang === 'ml' || lang === 'te') &&
    backendProvider === 'azure' &&
    backendSttSupported &&
    canRecordAudio;

  const supported = browserSttSupported || (backendSttSupported && canRecordAudio);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current != null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const cleanupMediaRecorder = useCallback(() => {
    if (vadRafRef.current != null) {
      window.cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (mediaAudioCtxRef.current) {
      void mediaAudioCtxRef.current.close().catch(() => {});
      mediaAudioCtxRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore.
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      mediaStreamRef.current = null;
    }
    mediaChunksRef.current = [];
  }, []);

  const onFinal = useCallback((cb: (text: string) => void) => {
    finalRef.current = cb;
  }, []);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    explicitStartRef.current = false;
    clearSilenceTimer();
    if (recogRef.current) {
      try {
        recogRef.current.stop();
      } catch {
        // Ignore if already stopped.
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore.
      }
    }
    setListening(false);
    setUserSpeaking(false);
    setInterim('');
  }, [clearSilenceTimer]);

  const abort = useCallback(() => {
    sessionIdRef.current += 1;
    manualStopRef.current = true;
    explicitStartRef.current = false;
    clearSilenceTimer();
    if (recogRef.current) {
      try {
        recogRef.current.abort();
      } catch {
        // Ignore if already stopped.
      }
      recogRef.current = null;
    }
    cleanupMediaRecorder();
    setListening(false);
    setUserSpeaking(false);
    setInterim('');
  }, [clearSilenceTimer, cleanupMediaRecorder]);

  const startCloudRecorder = useCallback(
    async (mySessionId: number) => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (mySessionId !== sessionIdRef.current) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        mediaStreamRef.current = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm';
        const recorder = new MediaRecorder(stream, { mimeType });
        mediaChunksRef.current = [];
        mediaRecorderRef.current = recorder;

        // Real microphone energy detection via Web Audio AnalyserNode.
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioCtx = new AudioCtx();
        mediaAudioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        let lastVoiceAt = 0;
        const startedAt = Date.now();

        const monitorVolume = () => {
          if (mySessionId !== sessionIdRef.current || recorder.state !== 'recording') return;
          analyser.getByteTimeDomainData(dataArray);
          let sumSq = 0;
          for (let i = 0; i < dataArray.length; i += 1) {
            const v = (dataArray[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / dataArray.length);
          const now = Date.now();

          if (rms > 0.02) {
            gotSpeechRef.current = true;
            lastVoiceAt = now;
            setUserSpeaking(true);
          } else if (gotSpeechRef.current && now - lastVoiceAt > 1600) {
            setUserSpeaking(false);
            if (recorder.state === 'recording') {
              recorder.stop();
              return;
            }
          } else if (!gotSpeechRef.current && now - startedAt > NO_SPEECH_TIMEOUT_MS) {
            errorEmittedRef.current = true;
            explicitStartRef.current = false;
            if (recorder.state === 'recording') {
              recorder.stop();
            }
            setError('no-speech');
            return;
          }
          vadRafRef.current = window.requestAnimationFrame(monitorVolume);
        };

        recorder.onstart = () => {
          if (mySessionId !== sessionIdRef.current) return;
          setListening(true);
          setUserSpeaking(false);
          vadRafRef.current = window.requestAnimationFrame(monitorVolume);
        };

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) mediaChunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          if (vadRafRef.current != null) {
            window.cancelAnimationFrame(vadRafRef.current);
            vadRafRef.current = null;
          }
          void audioCtx.close().catch(() => {});
          if (mediaAudioCtxRef.current === audioCtx) mediaAudioCtxRef.current = null;
          stream.getTracks().forEach((tr) => tr.stop());
          mediaStreamRef.current = null;
          mediaRecorderRef.current = null;

          if (mySessionId !== sessionIdRef.current) return;

          const blob = new Blob(mediaChunksRef.current, { type: mimeType });
          mediaChunksRef.current = [];
          setListening(false);
          setUserSpeaking(false);

          if (errorEmittedRef.current || (!gotSpeechRef.current && blob.size < 1000)) {
            if (!errorEmittedRef.current) {
              errorEmittedRef.current = true;
              setError('no-speech');
            }
            return;
          }

          try {
            const wavBase64 = await blobToWav16kBase64(blob);
            if (mySessionId !== sessionIdRef.current) return;

            const apiRes = await fetch('/api/stt', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: wavBase64,
                mimeType: 'audio/wav',
                lang,
              }),
            });
            if (mySessionId !== sessionIdRef.current) return;
            if (!apiRes.ok) {
              const errJson = (await apiRes.json().catch(() => null)) as { error?: string } | null;
              setError(errJson?.error === 'AZURE_AUTH_FAILED' ? 'service-not-allowed' : 'network');
              return;
            }
            const json = (await apiRes.json()) as { transcript?: string };
            const transcript = (json.transcript ?? '').trim();
            if (!transcript) {
              setError('no-speech');
              return;
            }
            finalRef.current?.(transcript);
          } catch {
            if (mySessionId === sessionIdRef.current) {
              setError('network');
            }
          }
        };

        recorder.start(250);
      } catch (err) {
        if (mySessionId !== sessionIdRef.current) return;
        const name = (err as { name?: string })?.name ?? '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setError('not-allowed');
        } else {
          setError('audio-capture');
        }
      }
    },
    [lang],
  );

  const start = useCallback(() => {
    if (!supported) return;

    sessionIdRef.current += 1;
    const mySessionId = sessionIdRef.current;
    clearSilenceTimer();

    if (recogRef.current) {
      try {
        recogRef.current.abort();
      } catch {
        // Ignore.
      }
      recogRef.current = null;
    }
    cleanupMediaRecorder();

    explicitStartRef.current = true;
    manualStopRef.current = false;
    gotSpeechRef.current = false;
    errorEmittedRef.current = false;
    setError(null);
    setInterim('');
    setUserSpeaking(false);

    if (preferBackendForLang || (!browserSttSupported && backendSttSupported && canRecordAudio)) {
      void startCloudRecorder(mySessionId);
      return;
    }

    const Ctor = getRecognitionCtor()!;
    const recog = new Ctor();
    recog.lang = langCode(lang);
    recog.continuous = false;
    recog.interimResults = true;
    recog.maxAlternatives = 1;

    recog.onstart = () => {
      if (mySessionId !== sessionIdRef.current) return;
      setListening(true);
      setUserSpeaking(false);
      clearSilenceTimer();
      silenceTimerRef.current = window.setTimeout(() => {
        if (
          mySessionId === sessionIdRef.current &&
          explicitStartRef.current &&
          !gotSpeechRef.current &&
          !errorEmittedRef.current &&
          !manualStopRef.current
        ) {
          errorEmittedRef.current = true;
          explicitStartRef.current = false;
          try {
            recog.stop();
          } catch {
            // Ignore.
          }
          setListening(false);
          setUserSpeaking(false);
          setInterim('');
          setError('no-speech');
        }
      }, NO_SPEECH_TIMEOUT_MS);
    };

    recog.onspeechstart = () => {
      if (mySessionId !== sessionIdRef.current) return;
      gotSpeechRef.current = true;
      clearSilenceTimer();
      setUserSpeaking(true);
    };

    recog.onspeechend = () => {
      if (mySessionId !== sessionIdRef.current) return;
      setUserSpeaking(false);
    };

    recog.onend = () => {
      if (mySessionId !== sessionIdRef.current) return;
      clearSilenceTimer();
      const shouldReportEmpty =
        explicitStartRef.current &&
        !gotSpeechRef.current &&
        !errorEmittedRef.current &&
        !manualStopRef.current;
      explicitStartRef.current = false;
      recogRef.current = null;
      setListening(false);
      setUserSpeaking(false);
      setInterim('');
      if (shouldReportEmpty) {
        errorEmittedRef.current = true;
        setError('no-speech');
      }
    };

    recog.onerror = (e) => {
      if (mySessionId !== sessionIdRef.current) return;
      clearSilenceTimer();
      const errCode = e.error || 'error';
      const wasExplicit = explicitStartRef.current;
      const wasManual = manualStopRef.current;
      explicitStartRef.current = false;
      recogRef.current = null;
      setListening(false);
      setUserSpeaking(false);
      setInterim('');

      if (errCode === 'aborted' || wasManual) return;
      if (
        (errCode === 'language-not-supported' || errCode === 'network') &&
        backendSttSupported &&
        canRecordAudio
      ) {
        void startCloudRecorder(mySessionId);
        return;
      }
      if (errCode === 'no-speech' && (!wasExplicit || gotSpeechRef.current)) return;

      if (!errorEmittedRef.current) {
        errorEmittedRef.current = true;
        setError(errCode);
      }
    };

    recog.onresult = (e) => {
      if (mySessionId !== sessionIdRef.current) return;
      gotSpeechRef.current = true;
      clearSilenceTimer();

      let finalText = '';
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interimText += r[0].transcript;
      }
      if (interimText) {
        setUserSpeaking(true);
        setInterim(interimText);
      }
      if (finalText.trim()) {
        explicitStartRef.current = false;
        setInterim('');
        setUserSpeaking(false);
        const cb = finalRef.current;
        if (cb) cb(finalText.trim());
      }
    };

    recogRef.current = recog;
    try {
      recog.start();
    } catch {
      explicitStartRef.current = false;
      clearSilenceTimer();
      recogRef.current = null;
      setListening(false);
    }
  }, [
    lang,
    supported,
    preferBackendForLang,
    browserSttSupported,
    backendSttSupported,
    canRecordAudio,
    clearSilenceTimer,
    cleanupMediaRecorder,
    startCloudRecorder,
  ]);

  // Clean up active recognition when language changes or component unmounts.
  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      explicitStartRef.current = false;
      manualStopRef.current = true;
      clearSilenceTimer();
      if (recogRef.current) {
        try {
          recogRef.current.abort();
        } catch {
          // Ignore.
        }
        recogRef.current = null;
      }
      cleanupMediaRecorder();
      setListening(false);
      setUserSpeaking(false);
      setInterim('');
    };
  }, [lang, clearSilenceTimer, cleanupMediaRecorder]);

  return useMemo(
    () => ({
      start,
      stop,
      abort,
      listening,
      userSpeaking,
      interim,
      error,
      supported,
      usingCloudStt: preferBackendForLang || (!browserSttSupported && backendSttSupported),
      onFinal,
      setError,
    }),
    [
      start,
      stop,
      abort,
      listening,
      userSpeaking,
      interim,
      error,
      supported,
      preferBackendForLang,
      browserSttSupported,
      backendSttSupported,
      onFinal,
    ],
  );
}
