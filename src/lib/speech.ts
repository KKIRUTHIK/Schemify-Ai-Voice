import { useCallback, useEffect, useRef, useState } from 'react';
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
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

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

function langCode(lang: Lang): string {
  return lang === 'ta' ? 'ta-IN' : 'en-IN';
}

export interface VoiceInfo {
  hasVoice: boolean;
  voiceName: string;
  langMatches: boolean;
}

export function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, []);

  const pickVoice = useCallback(
    (lang: Lang): VoiceInfo => {
      if (voices.length === 0) return { hasVoice: false, voiceName: '', langMatches: false };
      const code = langCode(lang);
      // 1. exact locale match
      let v = voices.find((vc) => vc.lang?.toLowerCase() === code.toLowerCase());
      // 2. same language family
      if (!v) {
        const fam = lang === 'ta' ? 'ta' : 'en';
        v = voices.find((vc) => vc.lang?.toLowerCase().startsWith(fam));
      }
      // 3. Indian English fallback for English
      if (!v && lang === 'en') {
        v = voices.find((vc) => vc.lang?.toLowerCase().includes('en-in'));
      }
      if (!v) {
        return { hasVoice: false, voiceName: '', langMatches: false };
      }
      return {
        hasVoice: true,
        voiceName: v.name,
        langMatches: v.lang?.toLowerCase().startsWith(lang === 'ta' ? 'ta' : 'en') ?? false,
      };
    },
    [voices],
  );

  return { voices, pickVoice };
}

export function useSpeech(lang: Lang) {
  const { pickVoice } = useVoices();
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const lastUtteranceRef = useRef<string>('');

  const cancel = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, opts?: { onEnd?: () => void }) => {
      if (muted || !isSpeechSynthesisSupported() || !text) {
        opts?.onEnd?.();
        return;
      }
      // Avoid overlapping speech.
      window.speechSynthesis.cancel();
      const info = pickVoice(lang);
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langCode(lang);
      if (info.hasVoice) {
        const vobj = window.speechSynthesis.getVoices().find((vv) => vv.name === info.voiceName);
        if (vobj) utter.voice = vobj;
      }
      utter.rate = 0.95;
      utter.pitch = 1;
      utter.onstart = () => setSpeaking(true);
      utter.onend = () => {
        setSpeaking(false);
        opts?.onEnd?.();
      };
      utter.onerror = () => {
        setSpeaking(false);
        opts?.onEnd?.();
      };
      lastUtteranceRef.current = text;
      window.speechSynthesis.speak(utter);
    },
    [lang, muted, pickVoice],
  );

  const repeat = useCallback(
    (onEnd?: () => void) => {
      if (lastUtteranceRef.current) speak(lastUtteranceRef.current, { onEnd });
    },
    [speak],
  );

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      if (next && isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
      }
      return next;
    });
  }, []);

  return { speak, cancel, repeat, speaking, muted, toggleMute, pickVoice };
}

export function useSpeechRecognition(lang: Lang) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef<((text: string) => void) | null>(null);
  const manualStopRef = useRef(false);

  const supported = isSpeechRecognitionSupported();

  const onFinal = useCallback((cb: (text: string) => void) => {
    finalRef.current = cb;
  }, []);

  const start = useCallback(() => {
    if (!supported) return;
    setError(null);
    setInterim('');
    const Ctor = getRecognitionCtor()!;
    const recog = new Ctor();
    recog.lang = langCode(lang);
    recog.continuous = false;
    recog.interimResults = true;
    recog.maxAlternatives = 1;
    manualStopRef.current = false;

    recog.onstart = () => setListening(true);
    recog.onend = () => {
      setListening(false);
      setInterim('');
    };
    recog.onerror = (e) => {
      setListening(false);
      setInterim('');
      setError(e.error || 'error');
    };
    recog.onresult = (e) => {
      let finalText = '';
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interimText += r[0].transcript;
      }
      if (interimText) setInterim(interimText);
      if (finalText.trim()) {
        setInterim('');
        const cb = finalRef.current;
        if (cb) cb(finalText.trim());
      }
    };
    recogRef.current = recog;
    try {
      recog.start();
    } catch {
      // start() throws if already started; ignore.
    }
  }, [lang, supported]);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    recogRef.current?.stop();
    setListening(false);
  }, []);

  useEffect(() => {
    return () => {
      recogRef.current?.abort();
    };
  }, []);

  return { start, stop, listening, interim, error, supported, onFinal, setError };
}
