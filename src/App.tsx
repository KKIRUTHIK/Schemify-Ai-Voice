import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Square,
  Send,
  Languages,
  Shield,
  Trash2,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Radio,
} from 'lucide-react';
import type { IntentCategory, Lang, Message, UserProfile } from '@/types';
import { STRINGS, type Strings } from '@/lib/i18n';
import {
  buildSteps,
  detectIntent,
  isSkipCommand,
  parseAcres,
  parseAge,
  parseIncome,
  parseState,
  parseYesNo,
  progressPct,
  stepIndex,
  type StepId,
} from '@/lib/conversation';
import { matchSchemes } from '@/lib/matching';
import {
  langCode,
  useSpeech,
  useSpeechRecognition,
} from '@/lib/speech';
import { SchemeCard } from '@/components/SchemeCard';

type Phase = 'welcome' | 'conversation' | 'results';

const LANGUAGES: { code: Lang; nativeLabel: string }[] = [
  { code: 'ta', nativeLabel: 'தமிழ்' },
  { code: 'en', nativeLabel: 'English' },
  { code: 'ml', nativeLabel: 'മലയാളം' },
  { code: 'hi', nativeLabel: 'हिन्दी' },
  { code: 'te', nativeLabel: 'తెలుగు' },
];

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `m${idCounter}`;
}

const QUESTION_KEY: Record<StepId, keyof Strings> = {
  intent: 'askIntent',
  name: 'askName',
  age: 'askAge',
  state: 'askState',
  occupation: 'askOccupation',
  income: 'askIncome',
  land: 'askLand',
  landAcres: 'askLandAcres',
  confirm: 'askConfirm',
};

function questionText(t: Strings, step: StepId): string {
  const v = t[QUESTION_KEY[step]];
  return typeof v === 'string' ? v : '';
}

export default function App() {
  const [lang, setLang] = useState<Lang>('ta');
  const [phase, setPhase] = useState<Phase>('welcome');
  const [voiceActive, setVoiceActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<StepId>('intent');
  const [text, setText] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const processedRef = useRef<string>('');
  const pendingTimerRef = useRef<number | null>(null);
  const spokenMessageIdsRef = useRef<Set<string>>(new Set());

  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  const voiceActiveRef = useRef<boolean>(voiceActive);
  voiceActiveRef.current = voiceActive;
  const langRef = useRef<Lang>(lang);
  langRef.current = lang;
  const messagesRef = useRef<Message[]>(messages);
  messagesRef.current = messages;

  const t = STRINGS[lang];
  const steps = useMemo(() => buildSteps(profile.intent), [profile.intent]);
  const progress = progressPct(steps, currentStep);

  const speech = useSpeech(lang);
  const recognition = useSpeechRecognition(lang, speech.backendCapabilities);
  const recogSupported = recognition.supported;
  const voiceInfo = useMemo(() => speech.pickVoice(lang), [speech, lang]);

  // Keep <html lang> synced with selected language for proper Indic font rendering.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Clear pending timers on unmount.
  useEffect(() => {
    return () => {
      if (pendingTimerRef.current != null) window.clearTimeout(pendingTimerRef.current);
    };
  }, []);

  const clearTimers = useCallback(() => {
    if (pendingTimerRef.current != null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, []);

  const speakAssistantOnce = useCallback(
    (msgId: string, textToSpeak: string, targetLang: Lang, overrideVoiceActive?: boolean) => {
      const shouldSpeak = overrideVoiceActive ?? voiceActiveRef.current;
      if (!shouldSpeak || speech.muted) return;
      if (spokenMessageIdsRef.current.has(msgId)) return;
      spokenMessageIdsRef.current.add(msgId);
      speech.speak(textToSpeak, { messageId: msgId, lang: targetLang });
    },
    [speech],
  );

  // Scroll conversation to bottom on new messages.
  const convRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    convRef.current?.scrollTo({ top: convRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, recognition.interim, processing]);

  const askQuestion = useCallback(
    (step: StepId, opts?: { langOverride?: Lang; speakOverride?: boolean }) => {
      const activeLang = opts?.langOverride ?? langRef.current;
      const activeStrings = STRINGS[activeLang];
      const question = questionText(activeStrings, step);
      const msgId = nextId();
      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          sender: 'assistant',
          text: question,
          ts: Date.now(),
          stepId: step,
          lang: activeLang,
        },
      ]);
      speakAssistantOnce(msgId, question, activeLang, opts?.speakOverride);
    },
    [speakAssistantOnce],
  );

  // Begin the conversation flow.
  const startConversation = useCallback(
    (enableVoice: boolean) => {
      clearTimers();
      speech.resetPlayback();
      recognition.abort();
      spokenMessageIdsRef.current.clear();
      setVoiceError(null);
      setProcessing(false);
      setVoiceActive(enableVoice);
      voiceActiveRef.current = enableVoice;
      if (enableVoice) {
        speech.setMuted(false);
      }
      setPhase('conversation');
      phaseRef.current = 'conversation';
      setProfile({});
      setMessages([]);
      setCurrentStep('intent');
      processedRef.current = '';
      // Ask the first question after state settles.
      pendingTimerRef.current = window.setTimeout(() => {
        askQuestion('intent', { speakOverride: enableVoice });
      }, 60);
    },
    [askQuestion, clearTimers, recognition, speech],
  );

  const activateVoice = useCallback(() => {
    startConversation(true);
  }, [startConversation]);

  const activateTyping = useCallback(() => {
    startConversation(false);
  }, [startConversation]);

  const handleLanguageSwitch = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      clearTimers();
      speech.resetPlayback();
      recognition.abort();
      setVoiceError(null);
      setProcessing(false);
      setLang(next);
      langRef.current = next;

      if (phaseRef.current === 'conversation') {
        const nextT = STRINGS[next];
        const nextQuestion = questionText(nextT, currentStep);
        const replacementId = nextId();
        const last = messagesRef.current[messagesRef.current.length - 1];
        const shouldReplace = Boolean(
          last && last.sender === 'assistant' && last.stepId === currentStep,
        );

        if (shouldReplace) {
          setMessages((prev) => {
            const tail = prev[prev.length - 1];
            if (!tail || tail.sender !== 'assistant' || tail.stepId !== currentStep) {
              return prev;
            }
            return [
              ...prev.slice(0, -1),
              {
                ...tail,
                id: replacementId,
                text: nextQuestion,
                lang: next,
                ts: Date.now(),
              },
            ];
          });
        }

        processedRef.current = '';
        pendingTimerRef.current = window.setTimeout(() => {
          if (shouldReplace && voiceActiveRef.current) {
            speakAssistantOnce(replacementId, nextQuestion, next);
          }
        }, 60);
      }
    },
    [lang, clearTimers, speech, recognition, currentStep, speakAssistantOnce],
  );

  const endConversation = useCallback(() => {
    clearTimers();
    speech.resetPlayback();
    recognition.abort();
    spokenMessageIdsRef.current.clear();
    setVoiceError(null);
    setProcessing(false);
    setVoiceActive(false);
    voiceActiveRef.current = false;
    setPhase('welcome');
    phaseRef.current = 'welcome';
    setMessages([]);
    setProfile({});
    setCurrentStep('intent');
    processedRef.current = '';
  }, [clearTimers, speech, recognition]);

  const clearData = useCallback(() => {
    endConversation();
    setShowClearConfirm(false);
  }, [endConversation]);

  const lastAssistantMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].sender === 'assistant' && messages[i].stepId) {
        return messages[i];
      }
    }
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].sender === 'assistant') return messages[i];
    }
    return null;
  }, [messages]);

  const replayLastAssistant = useCallback(() => {
    if (!lastAssistantMessage) return;
    setVoiceError(null);
    recognition.stop();
    speech.repeat(
      undefined,
      lastAssistantMessage.text,
      lastAssistantMessage.lang ?? langRef.current,
      lastAssistantMessage.id,
    );
  }, [lastAssistantMessage, recognition, speech]);

  const stopSpeaking = useCallback(() => {
    speech.cancel();
  }, [speech]);

  const toggleMute = useCallback(() => {
    speech.toggleMute();
  }, [speech]);

  const startListening = useCallback(() => {
    if (!recogSupported || processing) return;
    setVoiceError(null);
    // Interrupt AI speech cleanly before opening microphone so TTS and STT never conflict.
    speech.cancel();
    // Enable two-way voice responses when the user uses voice input.
    if (!voiceActiveRef.current) {
      setVoiceActive(true);
      voiceActiveRef.current = true;
    }
    recognition.start();
  }, [recogSupported, processing, speech, recognition]);

  const stopListening = useCallback(() => {
    recognition.stop();
  }, [recognition]);

  // Core answer processing — used by both voice & text.
  const processAnswer = useCallback(
    (raw: string) => {
      const clean = raw.trim();
      if (!clean || phaseRef.current !== 'conversation') return;
      const dedupe = `${currentStep}:${clean.toLowerCase()}`;
      if (processedRef.current === dedupe) return;
      processedRef.current = dedupe;

      setVoiceError(null);
      speech.cancel();

      setMessages((prev) => [
        ...prev,
        { id: nextId(), sender: 'user', text: clean, ts: Date.now() },
      ]);
      setProcessing(true);

      const next = { ...profile };
      const step = currentStep;
      const activeLang = langRef.current;
      const activeT = STRINGS[activeLang];

      if (step === 'intent') {
        const intent = detectIntent(clean);
        next.intent = intent ?? 'other';
      } else if (step === 'name') {
        if (!isSkipCommand(clean)) next.name = clean;
      } else if (step === 'age') {
        const a = parseAge(clean);
        if (a != null) next.age = a;
      } else if (step === 'state') {
        const parsed = parseState(clean);
        next.state = parsed.state;
        next.district = parsed.district;
      } else if (step === 'occupation') {
        next.occupation = clean;
      } else if (step === 'income') {
        const inc = parseIncome(clean);
        if (inc != null) next.income = inc;
      } else if (step === 'land') {
        const yn = parseYesNo(clean);
        if (yn != null) next.ownsLand = yn;
      } else if (step === 'landAcres') {
        const ac = parseAcres(clean);
        if (ac != null) next.landAcres = ac;
      } else if (step === 'confirm') {
        const yn = parseYesNo(clean);
        if (yn === true) {
          const finalMatches = matchSchemes(next);
          pendingTimerRef.current = window.setTimeout(() => {
            setProcessing(false);
            setProfile(next);
            setPhase('results');
            phaseRef.current = 'results';
            speakAssistantOnce(
              `results-${Date.now()}`,
              activeT.matchedSchemesCount(finalMatches.length),
              activeLang,
            );
          }, 220);
          return;
        }
        if (yn === false) {
          pendingTimerRef.current = window.setTimeout(() => {
            setProcessing(false);
            const restartId = nextId();
            setMessages((prev) => [
              ...prev,
              {
                id: restartId,
                sender: 'assistant',
                text: activeT.restartingCollection,
                ts: Date.now(),
                lang: activeLang,
              },
            ]);
            setProfile({});
            setCurrentStep('intent');
            processedRef.current = '';
            pendingTimerRef.current = window.setTimeout(() => {
              askQuestion('intent', { langOverride: activeLang });
            }, 220);
          }, 220);
          return;
        }
        // If confirmation wasn't clearly yes/no, gently clarify without losing collected profile.
        pendingTimerRef.current = window.setTimeout(() => {
          setProcessing(false);
          processedRef.current = '';
          const clarifyId = nextId();
          setMessages((prev) => [
            ...prev,
            {
              id: clarifyId,
              sender: 'assistant',
              text: activeT.confirmClarify,
              ts: Date.now(),
              stepId: 'confirm',
              lang: activeLang,
            },
          ]);
          speakAssistantOnce(clarifyId, activeT.confirmClarify, activeLang);
        }, 220);
        return;
      }

      const nextSteps = buildSteps(next.intent);
      const idx = stepIndex(nextSteps, step);
      const nextStep = nextSteps[idx + 1];

      setProfile(next);
      pendingTimerRef.current = window.setTimeout(() => {
        setProcessing(false);
        if (nextStep) {
          setCurrentStep(nextStep.id);
          processedRef.current = '';
          askQuestion(nextStep.id, { langOverride: activeLang });
        }
      }, 220);
    },
    [currentStep, profile, askQuestion, speech, speakAssistantOnce],
  );

  // Wire recognition final callback.
  useEffect(() => {
    recognition.onFinal((recognized) => {
      processAnswer(recognized);
    });
  }, [recognition, processAnswer]);

  // Surface recognition errors once per incident without ever firing during AI speech.
  useEffect(() => {
    if (!recognition.error) return;
    const err = recognition.error;
    recognition.setError(null);

    if (phaseRef.current !== 'conversation') return;
    if (err === 'no-speech' && speech.speaking) return;

    const activeLang = langRef.current;
    const activeT = STRINGS[activeLang];
    let msg = activeT.listeningError;
    if (err === 'not-allowed' || err === 'service-not-allowed') {
      msg = activeT.micDenied;
    } else if (err === 'audio-capture') {
      msg = activeT.micNotFound;
    } else if (err === 'language-not-supported') {
      msg = activeT.langNotSupportedRecog(activeT.languageNames[activeLang]);
    } else if (err === 'no-speech') {
      msg = activeT.transcriptEmpty;
    } else if (err === 'network') {
      msg = activeT.listeningError;
    }

    setVoiceError(msg);
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.sender === 'assistant' && last.text === msg) {
        return prev;
      }
      return [...prev, { id: nextId(), sender: 'assistant', text: msg, ts: Date.now() }];
    });
  }, [recognition, speech.speaking]);

  const submitText = () => {
    if (!text.trim() || processing) return;
    if (recognition.listening) recognition.stop();
    processAnswer(text);
    setText('');
  };

  const onTextKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitText();
  };

  const goBack = () => {
    const idx = stepIndex(steps, currentStep);
    if (idx <= 0 || processing) return;
    clearTimers();
    speech.cancel();
    recognition.stop();
    setVoiceError(null);
    const prevStep = steps[idx - 1];
    const q = questionText(t, prevStep.id);
    const backMsgId = nextId();
    setCurrentStep(prevStep.id);
    setMessages((prev) => [
      ...prev,
      {
        id: backMsgId,
        sender: 'assistant',
        text: `${t.goingBackPrefix}${q}`,
        ts: Date.now(),
        stepId: prevStep.id,
        lang,
      },
    ]);
    processedRef.current = '';
    speakAssistantOnce(backMsgId, q, lang);
  };

  const matches = useMemo(() => matchSchemes(profile), [profile]);

  const userSpeakingActive =
    recognition.listening && (recognition.userSpeaking || Boolean(recognition.interim));

  type AgentState =
    | 'processing'
    | 'user_speaking'
    | 'listening'
    | 'replaying'
    | 'speaking'
    | 'finished'
    | 'stopped'
    | 'error'
    | 'idle';

  const agentState: AgentState = processing
    ? 'processing'
    : userSpeakingActive
      ? 'user_speaking'
      : recognition.listening
        ? 'listening'
        : speech.playbackState === 'replaying'
          ? 'replaying'
          : speech.playbackState === 'speaking'
            ? 'speaking'
            : voiceError || speech.playbackState === 'error'
              ? 'error'
              : speech.playbackState === 'finished'
                ? 'finished'
                : speech.playbackState === 'stopped'
                  ? 'stopped'
                  : 'idle';

  const playbackErrorMessage =
    speech.playbackState === 'error'
      ? speech.playbackError === 'VOICE_UNAVAILABLE'
        ? t.voiceUnavailableShort
        : speech.playbackError === 'AZURE_AUTH_FAILED'
          ? speech.backendCapabilities?.authError ?? t.voiceUnavailableShort
          : t.listeningError
      : null;

  const statusLabel =
    agentState === 'processing'
      ? t.processingAnswer
      : agentState === 'user_speaking'
        ? t.userSpeaking
        : agentState === 'listening'
          ? t.listening
          : agentState === 'replaying'
            ? t.replaying
            : agentState === 'speaking'
              ? t.speaking
              : agentState === 'finished'
                ? t.speechFinished
                : agentState === 'stopped'
                  ? t.speechStopped
                  : agentState === 'error'
                    ? voiceError ?? playbackErrorMessage ?? t.listeningError
                    : speech.muted
                      ? t.audioMuted
                      : t.idle;

  const cloudVoiceActive =
    !voiceInfo.hasVoice &&
    Boolean(speech.backendCapabilities?.ttsSupported) &&
    (!speech.backendCapabilities?.verifiedVoices ||
      Boolean(speech.backendCapabilities.verifiedVoices[lang]));

  const missingVoiceWarning =
    speech.voicesLoaded &&
    speech.capabilitiesLoaded &&
    !voiceInfo.hasVoice &&
    !cloudVoiceActive
      ? speech.backendCapabilities?.authError ??
        t.noVoiceCloudMissing(t.languageNames[lang])
      : null;

  return (
    <div
      lang={lang}
      className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50/40 text-slate-900"
    >
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Shield size={18} />
            </div>
            <div>
              <p className="text-base font-semibold leading-tight">{t.appName}</p>
              <p className="text-[11px] leading-tight text-slate-500">{t.tagline}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 md:flex">
              <Shield size={12} /> {t.privacyBadge}
            </div>
            <LanguageSwitcher lang={lang} label={t.changeLanguage} onChange={handleLanguageSwitch} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-28 pt-4">
        {phase === 'welcome' && (
          <WelcomeScreen
            t={t}
            lang={lang}
            onVoice={activateVoice}
            onTyping={activateTyping}
            recogSupported={recogSupported}
            missingVoiceWarning={missingVoiceWarning}
          />
        )}

        {phase === 'conversation' && (
          <div className="space-y-4">
            {/* Progress */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-600">
                <span>{t.progress}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {t.step} {stepIndex(steps, currentStep) + 1}/{steps.length}
                </span>
                <button
                  type="button"
                  onClick={goBack}
                  disabled={stepIndex(steps, currentStep) <= 0 || processing}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ArrowLeft size={12} /> {t.back}
                </button>
              </div>
            </div>

            {/* Conversation */}
            <div
              ref={convRef}
              className="max-h-[40vh] space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              aria-live="polite"
            >
              {messages.map((m, idx) => (
                <Bubble
                  key={m.id}
                  message={m}
                  lang={m.lang ?? lang}
                  t={t}
                  isReplaying={speech.playbackState === 'replaying'}
                  isSpeakingThis={
                    speech.speaking &&
                    m.sender === 'assistant' &&
                    (speech.activeMessageId
                      ? speech.activeMessageId === m.id
                      : idx === messages.length - 1)
                  }
                  onReplay={
                    m.sender === 'assistant' && speech.supported
                      ? () => {
                          setVoiceError(null);
                          recognition.stop();
                          speech.repeat(undefined, m.text, m.lang ?? lang, m.id);
                        }
                      : undefined
                  }
                />
              ))}
              {recognition.interim && (
                <div className="flex justify-end">
                  <span className="rounded-2xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm italic text-blue-800">
                    {recognition.interim}
                  </span>
                </div>
              )}
            </div>

            {/* Voice / status card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {/* Distinct real-state status pill */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  data-testid="agent-state-badge"
                  data-playback-state={speech.playbackState}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                    agentState === 'speaking' || agentState === 'replaying'
                      ? 'bg-blue-50 text-blue-700'
                      : agentState === 'user_speaking'
                        ? 'bg-emerald-50 text-emerald-700'
                        : agentState === 'listening'
                          ? 'bg-rose-50 text-rose-700'
                          : agentState === 'processing'
                            ? 'bg-amber-50 text-amber-800'
                            : agentState === 'finished'
                              ? 'bg-emerald-50 text-emerald-700'
                              : agentState === 'error'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {agentState === 'processing' && <Loader2 size={13} className="animate-spin" />}
                  {(agentState === 'speaking' || agentState === 'replaying') && (
                    <VoiceWaveBars active color="bg-blue-600" />
                  )}
                  {agentState === 'user_speaking' && <VoiceWaveBars active color="bg-emerald-600" />}
                  {agentState === 'listening' && <Radio size={13} className="animate-pulse" />}
                  {agentState === 'finished' && <CheckCircle2 size={13} />}
                  {agentState === 'error' && <AlertTriangle size={13} />}
                  {statusLabel}
                </span>

                <span className="text-[11px] text-slate-500">
                  {t.speechRecogLabel}:{' '}
                  {recogSupported
                    ? t.speechRecogSupported(langCode(lang))
                    : t.speechRecogUnsupportedShort}
                </span>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <button
                    type="button"
                    onClick={recognition.listening ? stopListening : startListening}
                    disabled={!recogSupported || processing}
                    aria-label={recognition.listening ? t.stopListening : t.startListening}
                    className={`flex h-20 w-20 items-center justify-center rounded-full transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                      userSpeakingActive
                        ? 'scale-105 bg-emerald-600 text-white shadow-lg'
                        : recognition.listening
                          ? 'scale-105 bg-rose-600 text-white shadow-lg'
                          : recogSupported
                            ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                            : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {recognition.listening && (
                      <span
                        className={`absolute inset-0 animate-ping rounded-full ${
                          userSpeakingActive ? 'bg-emerald-400/40' : 'bg-rose-400/40'
                        }`}
                      />
                    )}
                    {recognition.listening ? (
                      <MicOff size={28} className="relative" />
                    ) : (
                      <Mic size={28} className="relative" />
                    )}
                  </button>
                  {speech.speaking && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow"
                    >
                      <Volume2 size={14} />
                    </span>
                  )}
                </div>

                {voiceActive && recogSupported && (
                  <p className="text-center text-xs text-slate-500">{t.autoListenHint}</p>
                )}

                {voiceInfo.hasVoice && (
                  <p className="text-center text-[11px] text-slate-400">
                    {t.voiceAvailableLabel(`${voiceInfo.voiceName} (${voiceInfo.voiceLang})`)}
                  </p>
                )}

                {cloudVoiceActive && speech.backendCapabilities?.provider && (
                  <p className="text-center text-[11px] text-emerald-700">
                    {t.cloudVoiceLabel(speech.backendCapabilities.provider, langCode(lang))}
                  </p>
                )}

                {!recogSupported && (
                  <p className="flex w-full items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                    {t.voiceUnsupported}
                  </p>
                )}

                {missingVoiceWarning && (
                  <p className="flex w-full items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    <Info size={14} className="mt-0.5 shrink-0" />
                    {missingVoiceWarning}
                  </p>
                )}
              </div>

              {/* Explicit Voice Agent Controls */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <CtrlBtn
                  icon={<Mic size={15} />}
                  label={t.startListening}
                  onClick={startListening}
                  disabled={!recogSupported || recognition.listening || processing}
                />
                <CtrlBtn
                  icon={<MicOff size={15} />}
                  label={t.stopListening}
                  onClick={stopListening}
                  disabled={!recognition.listening}
                />
                <CtrlBtn
                  icon={<RotateCcw size={15} />}
                  label={t.repeat}
                  onClick={replayLastAssistant}
                  disabled={!speech.supported || !lastAssistantMessage}
                />
                <CtrlBtn
                  icon={<Square size={15} />}
                  label={t.stopSpeaking}
                  onClick={stopSpeaking}
                  disabled={!speech.speaking}
                />
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <CtrlBtn
                  icon={speech.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  label={speech.muted ? t.unmute : t.mute}
                  onClick={toggleMute}
                  disabled={!speech.supported}
                />
                <CtrlBtn
                  icon={<Square size={15} />}
                  label={t.endConversation}
                  onClick={endConversation}
                  danger
                />
              </div>
            </div>

            {/* Text input alternative (always available) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onTextKeyDown}
                  placeholder={t.typePlaceholder}
                  aria-label={t.typePlaceholder}
                  disabled={processing}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={submitText}
                  disabled={!text.trim() || processing}
                  aria-label={t.send}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  <Send size={15} />
                  <span className="hidden sm:inline">{t.send}</span>
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-400">{t.typingMode}</p>
            </div>
          </div>
        )}

        {phase === 'results' && (
          <ResultsScreen
            t={t}
            lang={lang}
            matches={matches}
            profile={profile}
            speaking={speech.speaking}
            missingVoiceWarning={missingVoiceWarning}
            onSpeak={(msg) => speech.speak(msg, { lang, force: true })}
            onStopSpeak={stopSpeaking}
            onRestart={endConversation}
          />
        )}

        {/* Disclaimer */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-900">
          <p className="mb-1 flex items-center gap-1 font-semibold">
            <Info size={12} /> {t.importantNotice}
          </p>
          <p>{t.disclaimer}</p>
        </div>
      </main>

      {/* Footer actions */}
      {phase !== 'welcome' && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-2">
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              <Trash2 size={14} /> {t.clearData}
            </button>
            <button
              type="button"
              onClick={endConversation}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw size={14} /> {t.restart}
            </button>
          </div>
        </div>
      )}

      {showClearConfirm && (
        <Modal>
          <p className="text-sm text-slate-700">{t.confirmClear}</p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={clearData}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
            >
              {t.clearData}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function LanguageSwitcher({
  lang,
  label,
  onChange,
}: {
  lang: Lang;
  label: string;
  onChange: (l: Lang) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-0.5 rounded-2xl border border-slate-200 bg-white p-0.5 text-xs font-medium"
    >
      <Languages size={14} className="ml-1.5 mr-1 shrink-0 text-slate-500" />
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          lang={item.code}
          aria-pressed={lang === item.code}
          onClick={() => onChange(item.code)}
          className={`rounded-full px-2.5 py-1 transition ${
            lang === item.code
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {item.nativeLabel}
        </button>
      ))}
    </div>
  );
}

function VoiceWaveBars({ active, color }: { active: boolean; color: string }) {
  return (
    <span className="inline-flex h-3.5 items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2].map((idx) => (
        <span
          key={idx}
          className={`inline-block w-0.5 rounded-full ${color} ${
            active ? 'h-3.5 animate-voice-bar' : 'h-1.5'
          }`}
          style={active ? { animationDelay: `${idx * 140}ms` } : undefined}
        />
      ))}
    </span>
  );
}

function WelcomeScreen({
  t,
  lang,
  onVoice,
  onTyping,
  recogSupported,
  missingVoiceWarning,
}: {
  t: Strings;
  lang: Lang;
  onVoice: () => void;
  onTyping: () => void;
  recogSupported: boolean;
  missingVoiceWarning: string | null;
}) {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-600 to-teal-500 p-6 text-white shadow-sm">
        <h1 className="text-2xl font-bold leading-tight">{t.greeting}</h1>
        <p className="mt-2 text-sm leading-relaxed text-blue-50">{t.intro}</p>
        <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs">
          <Shield size={12} /> {t.privacyBadge}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-lg font-semibold">{t.startVoice}</h2>
        <p className="mb-4 text-sm text-slate-600">{t.startVoiceHint}</p>
        <button
          type="button"
          onClick={onVoice}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
        >
          <Mic size={20} /> {t.startVoice}
        </button>
        <button
          type="button"
          onClick={onTyping}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {t.typingMode}
        </button>
        {!recogSupported && (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            {t.voiceUnsupported}
          </p>
        )}
        {missingVoiceWarning && (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            <Info size={14} className="mt-0.5 shrink-0" />
            {missingVoiceWarning}
          </p>
        )}
      </section>

      <IntentPreview lang={lang} t={t} />
    </div>
  );
}

function IntentPreview({ lang, t }: { lang: Lang; t: Strings }) {
  const cats = Object.keys(t.intentOptions) as IntentCategory[];
  return (
    <section lang={lang} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="mb-3 text-sm font-semibold text-slate-700">{t.intentPreviewTitle}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {cats.map((c) => (
          <div
            key={c}
            className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          >
            {t.intentOptions[c]}
          </div>
        ))}
      </div>
    </section>
  );
}

function Bubble({
  message,
  lang,
  t,
  isSpeakingThis,
  isReplaying,
  onReplay,
}: {
  message: Message;
  lang: Lang;
  t: Strings;
  isSpeakingThis?: boolean;
  isReplaying?: boolean;
  onReplay?: () => void;
}) {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
          isUser ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800'
        }`}
        lang={lang}
      >
        <p>{message.text}</p>
        {!isUser && onReplay && (
          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-[11px] text-slate-500">
            <button
              type="button"
              onClick={onReplay}
              aria-label={t.replayMessageAria}
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
            >
              <Volume2 size={12} /> {t.repeat}
            </button>
            {isSpeakingThis && (
              <span className="inline-flex items-center gap-1 text-blue-600">
                <VoiceWaveBars active color="bg-blue-600" />{' '}
                {isReplaying ? t.replaying : t.speaking}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CtrlBtn({
  icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-medium transition disabled:opacity-40 ${
        danger
          ? 'border border-rose-200 text-rose-700 hover:bg-rose-50'
          : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
      }`}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

function ResultsScreen({
  t,
  lang,
  matches,
  profile,
  speaking,
  missingVoiceWarning,
  onSpeak,
  onStopSpeak,
  onRestart,
}: {
  t: Strings;
  lang: Lang;
  matches: ReturnType<typeof matchSchemes>;
  profile: UserProfile;
  speaking: boolean;
  missingVoiceWarning: string | null;
  onSpeak: (text: string) => void;
  onStopSpeak: () => void;
  onRestart: () => void;
}) {
  const displayState =
    lang === 'ta' && profile.state?.toLowerCase() === 'tamil nadu'
      ? 'தமிழ்நாடு'
      : profile.state;

  const summary = [
    `${t.name}: ${profile.name ?? t.notProvided}`,
    `${t.age}: ${profile.age != null ? profile.age : t.notProvided}`,
    `${t.state}: ${[displayState, profile.district].filter(Boolean).join(', ') || t.notProvided}`,
    `${t.occupation}: ${profile.occupation ?? t.notProvided}`,
    `${t.income}: ${profile.income != null ? `₹${profile.income}` : t.notProvided}`,
    ...(profile.ownsLand != null
      ? [`${t.land}: ${profile.ownsLand ? t.yesShort : t.noShort}`]
      : []),
  ];
  const summarySpeak = summary.join('. ');

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{t.profileSummary}</h2>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              {summary.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSpeak(summarySpeak)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Volume2 size={14} /> {t.listen}
            </button>
            {speaking && (
              <button
                type="button"
                onClick={onStopSpeak}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <Square size={12} /> {t.stopSpeaking}
              </button>
            )}
          </div>
        </div>
        {missingVoiceWarning && (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            <Info size={14} className="mt-0.5 shrink-0" />
            {missingVoiceWarning}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <CheckCircle2 size={18} className="text-emerald-600" />
        <h2 className="text-base font-semibold">{t.matchedSchemesCount(matches.length)}</h2>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <AlertTriangle size={28} className="mx-auto text-amber-500" />
          <p className="mt-2 font-medium text-slate-800">{t.noResults}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => (
            <SchemeCard
              key={m.scheme.schemeId}
              match={m}
              lang={lang}
              onListen={onSpeak}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={onRestart}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <RotateCcw size={16} /> {t.restart}
      </button>
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">{children}</div>
    </div>
  );
}
