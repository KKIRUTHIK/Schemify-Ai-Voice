import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Volume2,
  FileText,
  ListChecks,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  Lightbulb,
} from 'lucide-react';
import type { Lang, SchemeMatch } from '@/types';
import { STRINGS } from '@/lib/i18n';
import { matchReasons, schemeText } from '@/lib/schemeText';

interface Props {
  match: SchemeMatch;
  lang: Lang;
  onListen: (text: string) => void;
  onBack?: () => void;
}

export function SchemeCard({ match, lang, onListen, onBack }: Props) {
  const s = match.scheme;
  const t = STRINGS[lang];
  const localized = schemeText(s, lang);
  const reasons = matchReasons(match, lang);

  const [expanded, setExpanded] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [showApply, setShowApply] = useState(false);

  const listenText = `${localized.schemeName}. ${localized.description} ${t.benefits}: ${localized.benefits}`;

  return (
    <article
      lang={lang}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
              {s.governmentLevel === 'central' ? t.govCentral : t.govState}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{s.department}</span>
          </div>
          <h3 className="text-lg font-semibold leading-snug text-slate-900">
            {localized.schemeName}
          </h3>
        </div>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-slate-600">{localized.description}</p>

      <div className="mt-3 rounded-xl bg-blue-50/60 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{t.benefits}</p>
        <p className="mt-1 text-sm text-slate-800">{localized.benefits}</p>
      </div>

      {reasons.length > 0 && (
        <div className="mt-3 rounded-xl bg-amber-50/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">{t.matchReason}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {t.readMore}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        <button
          type="button"
          onClick={() => onListen(listenText)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Volume2 size={14} /> {t.listen}
        </button>
        <button
          type="button"
          onClick={() => setShowDocs((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <FileText size={14} /> {t.documents}
        </button>
        <button
          type="button"
          onClick={() => setShowApply((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ListChecks size={14} /> {t.apply}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.eligibility}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
              {localized.eligibility.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {showDocs && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.documents}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {localized.requiredDocuments.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
      )}

      {showApply && (
        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t.apply}</p>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-slate-700">
            {localized.applicationSteps.map((st, i) => (
              <li key={i}>{st}</li>
            ))}
          </ol>
          {localized.offlineApply && (
            <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
              <span className="font-semibold">{t.offlineApplyLabel}: </span>
              {localized.offlineApply}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2 text-xs">
          {s.verificationStatus === 'verified' ? (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <ShieldCheck size={14} /> {t.verified}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-700">
              <ShieldAlert size={14} /> {t.needsVerification}
            </span>
          )}
          <span className="text-slate-400">·</span>
          <span className="text-slate-500">
            {t.lastVerified}: {s.lastVerifiedDate}
          </span>
        </div>
        <a
          href={s.officialSourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline"
        >
          {t.officialSource} <ExternalLink size={14} />
        </a>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
        <Lightbulb size={14} className="mt-0.5 shrink-0 text-amber-600" />
        <p>{t.potentialEligibilityNote}</p>
      </div>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={14} /> {t.backToResults}
        </button>
      )}
    </article>
  );
}
