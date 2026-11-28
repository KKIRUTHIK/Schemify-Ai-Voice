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
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import type { IntentCategory, Lang, Message, UserProfile } from '@/types';
import { STRINGS } from '@/lib/i18n';
import {
  buildSteps,
  detectIntent,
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
import { useSpeech, useSpeechRecognition, isSpeechRecognitionSupported } from '@/lib/speech';
import { SchemeCard } from '@/components/SchemeCard';

type Phase = 'welcome' | 'conversation' | 'results';

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `m${idCounter}`;
}

const QUESTION_KEY: Record<StepId, keyof typeof STRINGS.en> = {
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

function questionText(t: typeof STRINGS.en, step: StepId): string {
  const v = t[QUESTION_KEY[step]];
  return typeof v === 'string' ? v : '';
}

export default function App() {
  const [lang, setLang] = useState<Lang>('ta');
  const [phase, setPhase] = useState<Phase>('welcome');
  const [voiceActive, setVoiceActive] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<StepId>('intent');
  const [text, setText] = useState('');
  const [showLangConfirm, setShowLangConfirm] = useState(false);
  const [pendingLang, setPendingLang] = useState<Lang | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const processedRef = useRef<string>('');

  const t = STRINGS[lang];
  const steps = useMemo(() => buildSteps(profile.intent), [profile.intent]);
  const progress = progressPct(steps, currentStep);

  const speech = useSpeech(lang);
  const recognition = useSpeechRecognition(lang);
  const recogSupported = isSpeechRecognitionSupported();

  // Scroll conversation to bottom on new messages.
  const convRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    convRef.current?.scrollTo({ top: convRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, recognition.interim]);

  const askQuestion = useCallback(
    (step: StepId) => {
      const question = questionText(t, step);
      setMessages((prev) => [
        ...prev,
        { id: nextId(), sender: 'assistant', text: question, ts: Date.now() },
      ]);
      if (voiceActive) {
        speech.speak(question, {
          onEnd: () => {
            // Auto-start listening after the assistant finishes speaking,
            // but only if voice is active and we are still in conversation.
            if (voiceActive && recogSupported) {
              setTimeout(() => recognition.start(), 250);
            }
          },
        });
      }
    },
    [t, voiceActive, speech, recognition, recogSupported],
  );

  // Begin the conversation flow.
  const startConversation = useCallback(() => {
    setPhase('conversation');
    setProfile({});
    setMessages([]);
    setCurrentStep('intent');
    processedRef.current = '';
    // Ask the first question after a tick so state settles.
    setTimeout(() => askQuestion('intent'), 50);
  }, [askQuestion]);

  const activateVoice = useCallback(() => {
    setVoiceActive(true);
    setVoiceWarning(null);
    // Check Tamil voice availability.
    if (lang === 'ta') {
      const info = speech.pickVoice(lang);
      if (!info.hasVoice) setVoiceWarning(t.noVoiceTa);
    }
    startConversation();
  }, [lang, speech, t.noVoiceTa, startConversation]);

  const activateTyping = useCallback(() => {
    setVoiceActive(false);
    speech.cancel();
    recognition.stop();
    startConversation();
  }, [speech, recognition, startConversation]);

  const handleLanguageSwitch = (next: Lang) => {
    if (next === lang) return;
    if (phase !== 'welcome') {
      setPendingLang(next);
      setShowLangConfirm(true);
      return;
    }
    setLang(next);
  };

  const confirmLanguageSwitch = () => {
    if (!pendingLang) return;
    setLang(pendingLang);
    setPendingLang(null);
    setShowLangConfirm(false);
    speech.cancel();
    recognition.stop();
    setVoiceActive(false);
    setPhase('welcome');
    setMessages([]);
    setProfile({});
    setCurrentStep('intent');
  };

  const endConversation = useCallback(() => {
    speech.cancel();
    recognition.stop();
    setVoiceActive(false);
    setPhase('welcome');
    setMessages([]);
    setProfile({});
    setCurrentStep('intent');
  }, [speech, recognition]);

  const clearData = useCallback(() => {
    endConversation();
    setShowClearConfirm(false);
  }, [endConversation]);

  const repeatQuestion = useCallback(() => {
    if (voiceActive) {
      speech.repeat(() => {
        if (recogSupported) setTimeout(() => recognition.start(), 200);
      });
    }
  }, [voiceActive, speech, recognition, recogSupported]);

  const stopSpeaking = useCallback(() => {
    speech.cancel();
  }, [speech]);

  const toggleMute = useCallback(() => {
    speech.toggleMute();
  }, [speech]);

  const restartListening = useCallback(() => {
    if (recogSupported) recognition.start();
  }, [recogSupported, recognition]);

  // Core answer processing — used by both voice & text.
  const processAnswer = useCallback(
    (raw: string) => {
      const clean = raw.trim();
      if (!clean) return;
      const dedupe = `${currentStep}:${clean.toLowerCase()}`;
      if (processedRef.current === dedupe) return;
      processedRef.current = dedupe;

      setMessages((prev) => [
        ...prev,
        { id: nextId(), sender: 'user', text: clean, ts: Date.now() },
      ]);

      const next = { ...profile };
      const step = currentStep;

      if (step === 'intent') {
        const intent = detectIntent(clean);
        next.intent = intent ?? 'other';
      } else if (step === 'name') {
        if (!/^(skip|தவிர்|வேண்டாம்)$/i.test(clean)) next.name = clean;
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
          setProfile(next);
          setPhase('results');
          speech.cancel();
          return;
        }
        if (yn === false) {
          // Restart profile collection.
          setMessages((prev) => [
            ...prev,
            {
              id: nextId(),
              sender: 'assistant',
              text: lang === 'ta' ? 'சரி, மீண்டும் தொடங்குவோம்.' : 'Okay, let’s start again.',
              ts: Date.now(),
            },
          ]);
          setProfile({});
          setCurrentStep('intent');
          setTimeout(() => askQuestion('intent'), 300);
          return;
        }
      }

      setProfile(next);
      // Advance to next step.
      const idx = stepIndex(steps, step);
      const nextStep = steps[idx + 1];
      if (nextStep) {
        setCurrentStep(nextStep.id);
        setTimeout(() => askQuestion(nextStep.id), 250);
      }
    },
    [currentStep, profile, steps, askQuestion, lang, speech],
  );

  // Wire recognition final callback.
  useEffect(() => {
    recognition.onFinal((text) => {
      processAnswer(text);
    });
  }, [recognition, processAnswer]);

  // Surface recognition errors as messages.
  useEffect(() => {
    if (!recognition.error) return;
    let msg = t.listeningError;
    if (recognition.error === 'not-allowed' || recognition.error === 'service-not-allowed') {
      msg = t.micDenied;
    } else if (recognition.error === 'no-speech') {
      msg = t.transcriptEmpty;
    } else if (recognition.error === 'network') {
      msg = t.listeningError;
    }
    setMessages((prev) => [
      ...prev,
      { id: nextId(), sender: 'assistant', text: msg, ts: Date.now() },
    ]);
    recognition.setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recognition.error]);

  const submitText = () => {
    if (!text.trim()) return;
    processAnswer(text);
    setText('');
  };

  const onTextKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitText();
  };

  const goBack = () => {
    const idx = stepIndex(steps, currentStep);
    if (idx <= 0) return;
    const prevStep = steps[idx - 1];
    setCurrentStep(prevStep.id);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        sender: 'assistant',
        text: lang === 'ta' ? `முந்தைய கேள்விக்குச் செல்கிறோம்: ${questionText(t, prevStep.id)}` : `Going back: ${questionText(t, prevStep.id)}`,
        ts: Date.now(),
      },
    ]);
    processedRef.current = '';
    if (voiceActive) {
      speech.speak(questionText(t, prevStep.id), {
        onEnd: () => {
          if (recogSupported) setTimeout(() => recognition.start(), 200);
        },
      });
    }
  };

  const matches = useMemo(() => matchSchemes(profile), [profile]);

  const statusLabel = recognition.listening
    ? t.listening
    : speech.speaking
      ? t.speaking
      : voiceActive
        ? t.idle
        : '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50/40 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Shield size={18} />
            </div>
            <div>
              <p className="text-base font-semibold leading-tight">{t.appName}</p>
              <p className="text-[11px] leading-tight text-slate-500">{t.tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 sm:flex">
              <Shield size={12} /> {t.privacyBadge}
            </div>
            <LanguageSwitcher lang={lang} onChange={handleLanguageSwitch} />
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
                  onClick={goBack}
                  disabled={stepIndex(steps, currentStep) <= 0}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ArrowLeft size={12} /> {t.back}
                </button>
              </div>
            </div>

            {/* Conversation */}
            <div
              ref={convRef}
              className="max-h-[42vh] space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              aria-live="polite"
            >
              {messages.map((m) => (
                <Bubble key={m.id} message={m} lang={lang} />
              ))}
              {recognition.interim && (
                <div className="flex justify-end">
                  <span className="rounded-2xl bg-slate-100 px-3 py-2 text-sm italic text-slate-500">
                    {recognition.interim}
                  </span>
                </div>
              )}
            </div>

            {/* Voice / status card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <button
                    onClick={() => (recognition.listening ? recognition.stop() : recognition.start())}
                    disabled={!recogSupported || !voiceActive}
                    aria-label={recognition.listening ? t.stopListening : t.startListening}
                    className={`flex h-20 w-20 items-center justify-center rounded-full transition-all ${
                      recognition.listening
                        ? 'bg-rose-600 text-white scale-105 shadow-lg'
                        : voiceActive
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {recognition.listening ? (
                      <span className="absolute inset-0 animate-ping rounded-full bg-rose-400/40" />
                    ) : null}
                    <Mic size={28} className="relative" />
                  </button>
                  {speech.speaking && (
                    <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <Volume2 size={14} />
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-700">{statusLabel}</p>
                {voiceActive && recogSupported && (
                  <p className="text-center text-xs text-slate-500">{t.autoListenHint}</p>
                )}
                {!recogSupported && (
                  <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                    {t.voiceUnsupported}
                  </p>
                )}
                {voiceWarning && (
                  <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    <Info size={14} className="mt-0.5 shrink-0" />
                    {voiceWarning}
                  </p>
                )}
              </div>

              {/* Voice controls */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <CtrlBtn icon={<RotateCcw size={16} />} label={t.repeat} onClick={repeatQuestion} disabled={!voiceActive} />
                <CtrlBtn icon={speech.muted ? <VolumeX size={16} /> : <Volume2 size={16} />} label={speech.muted ? t.unmute : t.mute} onClick={toggleMute} disabled={!voiceActive} />
                <CtrlBtn icon={<Square size={16} />} label={t.stopSpeaking} onClick={stopSpeaking} disabled={!voiceActive || !speech.speaking} />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <CtrlBtn icon={<RefreshCw size={16} />} label={t.startListening} onClick={restartListening} disabled={!voiceActive || !recogSupported} />
                <CtrlBtn icon={<Square size={16} />} label={t.endConversation} onClick={endConversation} danger />
              </div>
            </div>

            {/* Text fallback */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={onTextKeyDown}
                  placeholder={t.typePlaceholder}
                  aria-label={t.typingMode}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  onClick={submitText}
                  aria-label={t.send}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Send size={16} />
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
            onSpeak={speech.speak}
            onRestart={endConversation}
          />
        )}

        {/* Disclaimer */}
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-900">
          <p className="mb-1 flex items-center gap-1 font-semibold">
            <Info size={12} /> {lang === 'ta' ? 'முக்கிய அறிவிப்பு' : 'Important notice'}
          </p>
          <p>{t.disclaimer}</p>
        </div>
      </main>

      {/* Footer actions */}
      {phase !== 'welcome' && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-2">
            <button
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              <Trash2 size={14} /> {t.clearData}
            </button>
            <button
              onClick={endConversation}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw size={14} /> {t.restart}
            </button>
          </div>
        </div>
      )}

      {/* Language switch confirm */}
      {showLangConfirm && (
        <Modal>
          <p className="text-sm text-slate-700">{t.changeLanguageWarning}</p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={() => {
                setShowLangConfirm(false);
                setPendingLang(null);
              }}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              {t.cancel}
            </button>
            <button
              onClick={confirmLanguageSwitch}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {t.proceed}
            </button>
          </div>
        </Modal>
      )}

      {showClearConfirm && (
        <Modal>
          <p className="text-sm text-slate-700">{t.confirmClear}</p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={() => setShowClearConfirm(false)}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              {t.cancel}
            </button>
            <button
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

function LanguageSwitcher({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="flex items-center rounded-full border border-slate-200 bg-white p-0.5 text-xs font-medium">
      <Languages size={14} className="ml-1 mr-1 text-slate-500" />
      <button
        onClick={() => onChange('ta')}
        className={`rounded-full px-2.5 py-1 transition ${lang === 'ta' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
      >
        தமிழ்
      </button>
      <button
        onClick={() => onChange('en')}
        className={`rounded-full px-2.5 py-1 transition ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
      >
        English
      </button>
    </div>
  );
}

function WelcomeScreen({
  t,
  lang,
  onVoice,
  onTyping,
  recogSupported,
}: {
  t: typeof STRINGS.en;
  lang: Lang;
  onVoice: () => void;
  onTyping: () => void;
  recogSupported: boolean;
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
          onClick={onVoice}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
        >
          <Mic size={20} /> {t.startVoice}
        </button>
        <button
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
      </section>

      <IntentPreview lang={lang} t={t} />
    </div>
  );
}

function IntentPreview({ lang, t }: { lang: Lang; t: typeof STRINGS.en }) {
  const cats = Object.keys(t.intentOptions) as IntentCategory[];
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="mb-3 text-sm font-semibold text-slate-700">
        {lang === 'ta' ? 'நான் இந்தத் துறைகளில் உதவுகிறேன்' : 'I can help with these areas'}
      </p>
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

function Bubble({ message, lang }: { message: Message; lang: Lang }) {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-slate-100 text-slate-800'
        }`}
        lang={lang === 'ta' ? 'ta' : 'en'}
      >
        {message.text}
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
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium transition disabled:opacity-40 ${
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
  onSpeak,
  onRestart,
}: {
  t: typeof STRINGS.en;
  lang: Lang;
  matches: ReturnType<typeof matchSchemes>;
  profile: UserProfile;
  onSpeak: (text: string) => void;
  onRestart: () => void;
}) {
  const summary = [
    `${t.name}: ${profile.name ?? t.notProvided}`,
    `${t.age}: ${profile.age != null ? profile.age : t.notProvided}`,
    `${t.state}: ${[profile.state, profile.district].filter(Boolean).join(', ') || t.notProvided}`,
    `${t.occupation}: ${profile.occupation ?? t.notProvided}`,
    `${t.income}: ${profile.income != null ? `₹${profile.income}` : t.notProvided}`,
  ];
  const summarySpeak = summary.join('. ');

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{t.profileSummary}</h2>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              {summary.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => onSpeak(summarySpeak)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Volume2 size={14} /> {t.listen}
          </button>
        </div>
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
              onBack={() => {}}
            />
          ))}
        </div>
      )}

      <button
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
