import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { copyTextToClipboard } from '../utils/format';

function formatNum(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return Number(value.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export default function PercentageCalculatorTool() {
  const { t } = useLanguage();
  const s = t.toolUI.percentageCalculator;

  const [p1X, setP1X] = useState('');
  const [p1Y, setP1Y] = useState('');
  const [p2X, setP2X] = useState('');
  const [p2Y, setP2Y] = useState('');
  const [p3From, setP3From] = useState('');
  const [p3To, setP3To] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const res1Valid = p1X.trim() !== '' && p1Y.trim() !== '' && Number.isFinite(Number(p1X)) && Number.isFinite(Number(p1Y));
  const res1 = res1Valid ? (Number(p1X) / 100) * Number(p1Y) : null;

  const p2Denom = Number(p2Y);
  const res2HasZero = p2Y.trim() !== '' && p2Denom === 0;
  const res2Valid = p2X.trim() !== '' && p2Y.trim() !== '' && !res2HasZero && Number.isFinite(Number(p2X)) && Number.isFinite(p2Denom);
  const res2 = res2Valid ? (Number(p2X) / p2Denom) * 100 : null;

  const p3Base = Number(p3From);
  const res3HasZero = p3From.trim() !== '' && p3Base === 0;
  const res3Valid = p3From.trim() !== '' && p3To.trim() !== '' && !res3HasZero && Number.isFinite(p3Base) && Number.isFinite(Number(p3To));
  const res3Diff = res3Valid ? Number(p3To) - p3Base : null;
  const res3Pct = res3Valid && res3Diff !== null ? (res3Diff / Math.abs(p3Base)) * 100 : null;

  const resetAll = () => {
    setP1X('');
    setP1Y('');
    setP2X('');
    setP2Y('');
    setP3From('');
    setP3To('');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-5 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] space-y-4">
        <h2 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
          {s.card1Title}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {s.whatIs && <span className="text-sm text-[#5C6180] dark:text-[#9CA1C0]">{s.whatIs}</span>}
          <input
            type="number"
            value={p1X}
            onChange={(e) => setP1X(e.target.value)}
            placeholder="15"
            aria-label="X %"
            className="w-28 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1A1D2F] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
          />
          <span className="text-sm text-[#5C6180] dark:text-[#9CA1C0]">{s.percentOf}</span>
          <input
            type="number"
            value={p1Y}
            onChange={(e) => setP1Y(e.target.value)}
            placeholder="200"
            aria-label="Y"
            className="w-32 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1A1D2F] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
          />
        </div>

        {res1 !== null && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF8] dark:border-[#24273C]">
            <div>
              <span className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.result} </span>
              <span className="font-mono font-bold text-xl text-[#6C4DFF] dark:text-[#A78BFA] tabular-nums">
                {formatNum(res1)}
              </span>
              <p className="text-xs text-[#6E7494] mt-0.5 font-mono tabular-nums">
                ({p1X} / 100) × {p1Y} = {formatNum(res1)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('p1', formatNum(res1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F2F3FB] dark:bg-[#22253A] text-[#3F4462] dark:text-[#CBD0EA] hover:text-[#6C4DFF] cursor-pointer"
            >
              {copiedId === 'p1' ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'p1' ? t.common.copied : t.common.copy}</span>
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl p-5 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] space-y-4">
        <h2 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
          {s.card2Title}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            value={p2X}
            onChange={(e) => setP2X(e.target.value)}
            placeholder="45"
            aria-label="X"
            className="w-28 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1A1D2F] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
          />
          <span className="text-sm text-[#5C6180] dark:text-[#9CA1C0]">{s.isWhatPercentOf}</span>
          <input
            type="number"
            value={p2Y}
            onChange={(e) => setP2Y(e.target.value)}
            placeholder="60"
            aria-label="Y"
            className="w-32 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1A1D2F] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
          />
        </div>

        {res2HasZero && <p className="text-xs text-[#C82D49] dark:text-[#FF8A9B]">{s.errZeroY}</p>}

        {res2 !== null && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF8] dark:border-[#24273C]">
            <div>
              <span className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.result} </span>
              <span className="font-mono font-bold text-xl text-[#6C4DFF] dark:text-[#A78BFA] tabular-nums">
                {formatNum(res2)}%
              </span>
              <p className="text-xs text-[#6E7494] mt-0.5 font-mono tabular-nums">
                ({p2X} / {p2Y}) × 100 = {formatNum(res2)}%
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('p2', `${formatNum(res2)}%`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F2F3FB] dark:bg-[#22253A] text-[#3F4462] dark:text-[#CBD0EA] hover:text-[#6C4DFF] cursor-pointer"
            >
              {copiedId === 'p2' ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'p2' ? t.common.copied : t.common.copy}</span>
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl p-5 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] space-y-4">
        <h2 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
          {s.card3Title}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-[#5C6180] dark:text-[#9CA1C0]">{s.from}</span>
          <input
            type="number"
            value={p3From}
            onChange={(e) => setP3From(e.target.value)}
            placeholder="100"
            aria-label={s.from}
            className="w-28 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1A1D2F] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
          />
          <span className="text-sm text-[#5C6180] dark:text-[#9CA1C0]">{s.to}</span>
          <input
            type="number"
            value={p3To}
            onChange={(e) => setP3To(e.target.value)}
            placeholder="125"
            aria-label={s.to}
            className="w-32 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F9FF] dark:bg-[#1A1D2F] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
          />
        </div>

        {res3HasZero && <p className="text-xs text-[#C82D49] dark:text-[#FF8A9B]">{s.errZeroInitial}</p>}

        {res3Pct !== null && res3Diff !== null && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF8] dark:border-[#24273C]">
            <div>
              <span className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">
                {res3Pct > 0 ? s.increase : res3Pct < 0 ? s.decrease : s.noChange}{' '}
              </span>
              <span
                className={`font-mono font-bold text-xl tabular-nums ${
                  res3Pct > 0
                    ? 'text-[#059669] dark:text-[#34D399]'
                    : res3Pct < 0
                      ? 'text-[#DC2626] dark:text-[#F87171]'
                      : 'text-[#14162B] dark:text-[#F3F4FC]'
                }`}
              >
                {res3Pct > 0 ? '+' : ''}
                {formatNum(res3Pct)}%
              </span>
              <p className="text-xs text-[#6E7494] mt-0.5 font-mono tabular-nums">
                {s.difference} {res3Diff > 0 ? '+' : ''}
                {formatNum(res3Diff)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('p3', `${res3Pct > 0 ? '+' : ''}${formatNum(res3Pct)}%`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F2F3FB] dark:bg-[#22253A] text-[#3F4462] dark:text-[#CBD0EA] hover:text-[#6C4DFF] cursor-pointer"
            >
              {copiedId === 'p3' ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'p3' ? t.common.copied : t.common.copy}</span>
            </button>
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{s.resetAll}</span>
        </button>
      </div>
    </div>
  );
}
