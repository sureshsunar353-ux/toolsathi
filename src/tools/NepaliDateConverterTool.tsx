import { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeftRight, Calendar, Check, Copy } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { copyTextToClipboard } from '../utils/format';
import {
  BS_MONTHS,
  convertADtoBS,
  convertBStoAD,
  getDaysInBSMonth,
  getTodayADIso,
  getTodayBS,
  SUPPORTED_AD_MAX,
  SUPPORTED_AD_MIN,
  SUPPORTED_BS_MAX_YEAR,
  SUPPORTED_BS_MIN_YEAR,
  toNepaliDigits,
} from '../utils/nepaliDate';

type Mode = 'bs-to-ad' | 'ad-to-bs';

export default function NepaliDateConverterTool() {
  const { t, fmt, language } = useLanguage();
  const s = t.toolUI.nepaliDate;

  const todayBS = useMemo(() => getTodayBS(), []);
  const todayAD = useMemo(() => getTodayADIso(), []);

  const [mode, setMode] = useState<Mode>('bs-to-ad');
  const [bsYear, setBsYear] = useState<string>(String(todayBS.year));
  const [bsMonth, setBsMonth] = useState<number>(todayBS.monthIndex);
  const [bsDay, setBsDay] = useState<string>(String(todayBS.day));
  const [adInput, setAdInput] = useState<string>(todayAD);
  const [copied, setCopied] = useState(false);

  const parsedYear = Number(bsYear);
  const parsedDay = Number(bsDay);
  const maxDaysInSelectedMonth = useMemo(
    () => getDaysInBSMonth(parsedYear, bsMonth),
    [parsedYear, bsMonth],
  );

  const conversion = useMemo(() => {
    if (mode === 'bs-to-ad') {
      if (!bsYear.trim() || !bsDay.trim()) {
        return { ok: false as const, error: s.errEmptyBs };
      }
      if (!Number.isInteger(parsedYear) || !Number.isInteger(parsedDay)) {
        return { ok: false as const, error: s.errIntegers };
      }
      if (parsedYear < SUPPORTED_BS_MIN_YEAR || parsedYear > SUPPORTED_BS_MAX_YEAR) {
        return {
          ok: false as const,
          error: fmt(s.errYearRange, {
            year: parsedYear,
            min: SUPPORTED_BS_MIN_YEAR,
            max: SUPPORTED_BS_MAX_YEAR,
          }),
        };
      }
      if (bsMonth < 0 || bsMonth > 11) {
        return { ok: false as const, error: s.errMonthRange };
      }
      const maxDays = getDaysInBSMonth(parsedYear, bsMonth);
      if (maxDays === null || parsedDay < 1 || parsedDay > maxDays) {
        const monthDef = BS_MONTHS[bsMonth] ?? BS_MONTHS[0];
        return {
          ok: false as const,
          error: fmt(s.errDayRange, {
            month: language === 'ne' ? monthDef.np : monthDef.en,
            year: parsedYear,
            max: maxDays ?? 30,
          }),
        };
      }
      return convertBStoAD(parsedYear, bsMonth, parsedDay);
    }

    if (!adInput.trim()) {
      return { ok: false as const, error: s.errEmptyAd };
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(adInput.trim());
    if (!match) {
      return { ok: false as const, error: s.errAdFormat };
    }
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
      return { ok: false as const, error: s.errAdInvalid };
    }
    if (adInput < SUPPORTED_AD_MIN || adInput > SUPPORTED_AD_MAX) {
      return {
        ok: false as const,
        error: fmt(s.errAdRange, { date: adInput, min: SUPPORTED_AD_MIN, max: SUPPORTED_AD_MAX }),
      };
    }
    return convertADtoBS(adInput);
  }, [mode, bsYear, bsMonth, bsDay, parsedYear, parsedDay, adInput, s, fmt, language]);

  const handleJumpToday = () => {
    setBsYear(String(todayBS.year));
    setBsMonth(todayBS.monthIndex);
    setBsDay(String(todayBS.day));
    setAdInput(todayAD);
  };

  const handleCopy = async () => {
    if (!conversion.ok) return;
    const { bs, ad } = conversion.result;
    const text =
      mode === 'bs-to-ad'
        ? `BS: ${bs.readableEn} (${bs.readableNp})\nAD: ${ad.weekdayEn}, ${ad.readableEn} (${ad.iso})`
        : `AD: ${ad.weekdayEn}, ${ad.readableEn} (${ad.iso})\nBS: ${bs.readableEn} (${bs.readableNp})`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Conversion direction"
          className="inline-flex flex-wrap p-1.5 rounded-2xl bg-[#EEF0FA] dark:bg-[#191B2C] border border-[#E2E5F4] dark:border-[#262A40]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'bs-to-ad'}
            onClick={() => setMode('bs-to-ad')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'bs-to-ad'
                ? 'bg-white dark:bg-[#2B2E48] text-[#6C4DFF] dark:text-white shadow-sm'
                : 'text-[#545A78] dark:text-[#A4A9C7] hover:text-[#14162B] dark:hover:text-white'
            }`}
          >
            {s.bsToAd}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'ad-to-bs'}
            onClick={() => setMode('ad-to-bs')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'ad-to-bs'
                ? 'bg-white dark:bg-[#2B2E48] text-[#6C4DFF] dark:text-white shadow-sm'
                : 'text-[#545A78] dark:text-[#A4A9C7] hover:text-[#14162B] dark:hover:text-white'
            }`}
          >
            {s.adToBs}
          </button>
        </div>

        <button
          type="button"
          onClick={handleJumpToday}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:border-[#6C4DFF]/50 hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{s.useToday}</span>
        </button>
      </div>

      {mode === 'bs-to-ad' ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bs-year" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
              {s.yearBs}
            </label>
            <input
              id="bs-year"
              type="number"
              min={SUPPORTED_BS_MIN_YEAR}
              max={SUPPORTED_BS_MAX_YEAR}
              value={bsYear}
              onChange={(e) => setBsYear(e.target.value)}
              placeholder={String(todayBS.year)}
              className="w-full rounded-xl px-3.5 py-3 text-base font-mono tabular-nums bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
            />
          </div>

          <div>
            <label htmlFor="bs-month" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
              {s.monthBs}
            </label>
            <select
              id="bs-month"
              value={bsMonth}
              onChange={(e) => setBsMonth(Number(e.target.value))}
              className="w-full rounded-xl px-3.5 py-3 text-base bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
            >
              {BS_MONTHS.map((m, idx) => (
                <option key={m.key} value={idx}>
                  {idx + 1}. {m.en} ({m.np})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bs-day" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
              {s.dayBs} {maxDaysInSelectedMonth ? `(1–${maxDaysInSelectedMonth})` : ''}
            </label>
            <input
              id="bs-day"
              type="number"
              min={1}
              max={maxDaysInSelectedMonth ?? 32}
              value={bsDay}
              onChange={(e) => setBsDay(e.target.value)}
              placeholder="1"
              className="w-full rounded-xl px-3.5 py-3 text-base font-mono tabular-nums bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
            />
          </div>
        </div>
      ) : (
        <div className="max-w-md">
          <label htmlFor="ad-date" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
            {s.adLabel}
          </label>
          <input
            id="ad-date"
            type="date"
            min={SUPPORTED_AD_MIN}
            max={SUPPORTED_AD_MAX}
            value={adInput}
            onChange={(e) => setAdInput(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-base font-mono tabular-nums bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
          />
        </div>
      )}

      {conversion.ok ? (
        <div className="rounded-2xl p-5 sm:p-7 bg-gradient-to-br from-[#F4F2FF] to-[#EEF4FF] dark:from-[#1E1B39] dark:to-[#162039] border border-[#DDD8FA] dark:border-[#312E59]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA] mb-1">
                  {mode === 'bs-to-ad' ? s.resultAd : s.resultBs}
                </p>
                {mode === 'bs-to-ad' ? (
                  <>
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#14162B] dark:text-[#F3F4FC]">
                      {conversion.result.ad.weekdayEn}, {conversion.result.ad.readableEn}
                    </p>
                    <p className="mt-1 font-mono text-sm text-[#4E5370] dark:text-[#B6BCD8] tabular-nums">
                      {conversion.result.ad.iso} · {conversion.result.bs.weekdayNp}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#14162B] dark:text-[#F3F4FC]">
                      {conversion.result.bs.readableNp}
                    </p>
                    <p className="mt-1 text-base font-medium text-[#3F4462] dark:text-[#CBD0EA]">
                      {conversion.result.bs.weekdayEn}, {conversion.result.bs.readableEn}
                    </p>
                    <p className="mt-1 font-mono text-sm text-[#5C6180] dark:text-[#9CA1C0] tabular-nums">
                      {conversion.result.bs.iso} (BS)
                    </p>
                  </>
                )}
              </div>

              <div className="pt-3 border-t border-[#D8D4F4] dark:border-[#2E2D52] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#4E5370] dark:text-[#B6BCD8]">
                <span className="inline-flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#6C4DFF] dark:text-[#A78BFA]" aria-hidden="true" />
                  {s.inputLabel}{' '}
                  <strong className="font-semibold text-[#14162B] dark:text-[#F3F4FC]">
                    {mode === 'bs-to-ad'
                      ? `${conversion.result.bs.readableEn} (${toNepaliDigits(conversion.result.bs.day)} ${conversion.result.bs.monthNp} ${toNepaliDigits(conversion.result.bs.year)})`
                      : `${conversion.result.ad.readableEn} (${conversion.result.ad.iso})`}
                  </strong>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#262944] text-[#2F3450] dark:text-[#F3F4FC] border border-[#D8D5F0] dark:border-[#393C61] hover:border-[#6C4DFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                  <span>{t.common.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>{s.copyResult}</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl p-4 bg-[#FFF1F2] dark:bg-[#351A22] border border-[#FECDD3] dark:border-[#63293A] text-sm text-[#9F1239] dark:text-[#FDA4AF]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{conversion.error}</span>
        </div>
      )}

      <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] text-xs sm:text-sm text-[#5C6180] dark:text-[#9CA1C0] leading-relaxed">
        <strong className="font-semibold text-[#14162B] dark:text-[#F3F4FC]">
          {s.supportedRange}
        </strong>{' '}
        BS <span className="font-mono tabular-nums">{SUPPORTED_BS_MIN_YEAR}-01-01</span> –{' '}
        <span className="font-mono tabular-nums">{SUPPORTED_BS_MAX_YEAR}-12-30</span> (AD{' '}
        <span className="font-mono tabular-nums">{SUPPORTED_AD_MIN}</span> –{' '}
        <span className="font-mono tabular-nums">{SUPPORTED_AD_MAX}</span>). {s.poweredBy}
      </div>
    </div>
  );
}
