import NepaliDate, { dateConfigMap } from 'nepali-date-converter';

export const BS_MONTHS = [
  { key: 'Baisakh', en: 'Baisakh', np: 'बैशाख' },
  { key: 'Jestha', en: 'Jestha', np: 'जेठ' },
  { key: 'Asar', en: 'Asar', np: 'असार' },
  { key: 'Shrawan', en: 'Shrawan', np: 'साउन' },
  { key: 'Bhadra', en: 'Bhadra', np: 'भदौ' },
  { key: 'Aswin', en: 'Aswin', np: 'असोज' },
  { key: 'Kartik', en: 'Kartik', np: 'कात्तिक' },
  { key: 'Mangsir', en: 'Mangsir', np: 'मंसिर' },
  { key: 'Poush', en: 'Poush', np: 'पुस' },
  { key: 'Magh', en: 'Magh', np: 'माघ' },
  { key: 'Falgun', en: 'Falgun', np: 'फागुन' },
  { key: 'Chaitra', en: 'Chaitra', np: 'चैत' },
] as const;

export const WEEKDAYS_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WEEKDAYS_NP = [
  'आइतबार',
  'सोमबार',
  'मंगलबार',
  'बुधबार',
  'बिहिबार',
  'शुक्रबार',
  'शनिबार',
];

export const AD_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toNepaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)] ?? d);
}

const configYears = Object.keys(dateConfigMap)
  .map(Number)
  .filter((y) => !Number.isNaN(y))
  .sort((a, b) => a - b);

export const SUPPORTED_BS_MIN_YEAR = configYears[0] ?? 2000;
export const SUPPORTED_BS_MAX_YEAR = configYears[configYears.length - 1] ?? 2090;

export const SUPPORTED_AD_MIN = '1943-04-14';
export const SUPPORTED_AD_MAX = '2034-04-13';

export function getDaysInBSMonth(year: number, monthIndex: number): number | null {
  const yearConfig = (dateConfigMap as Record<number, Record<string, number>>)[year];
  const monthDef = BS_MONTHS[monthIndex];
  if (!yearConfig || !monthDef) return null;
  const days = yearConfig[monthDef.key];
  return typeof days === 'number' ? days : null;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export interface ConvertedDateResult {
  bs: {
    year: number;
    monthIndex: number;
    monthEn: string;
    monthNp: string;
    day: number;
    weekdayIndex: number;
    weekdayEn: string;
    weekdayNp: string;
    iso: string;
    readableEn: string;
    readableNp: string;
  };
  ad: {
    year: number;
    monthIndex: number;
    monthEn: string;
    day: number;
    weekdayIndex: number;
    weekdayEn: string;
    weekdayNp: string;
    iso: string;
    readableEn: string;
  };
}

function buildResult(nd: NepaliDate): ConvertedDateResult {
  const bsYear = nd.getYear();
  const bsMonth = nd.getMonth();
  const bsDay = nd.getDate();
  const jsDate = nd.toJsDate();
  const adYear = jsDate.getFullYear();
  const adMonth = jsDate.getMonth();
  const adDay = jsDate.getDate();
  const weekdayIndex = jsDate.getDay();

  const bsMonthDef = BS_MONTHS[bsMonth] ?? BS_MONTHS[0];
  const weekdayEn = WEEKDAYS_EN[weekdayIndex] ?? '';
  const weekdayNp = WEEKDAYS_NP[weekdayIndex] ?? '';
  const adMonthEn = AD_MONTHS[adMonth] ?? '';

  return {
    bs: {
      year: bsYear,
      monthIndex: bsMonth,
      monthEn: bsMonthDef.en,
      monthNp: bsMonthDef.np,
      day: bsDay,
      weekdayIndex,
      weekdayEn,
      weekdayNp,
      iso: `${bsYear}-${pad2(bsMonth + 1)}-${pad2(bsDay)}`,
      readableEn: `${bsMonthDef.en} ${bsDay}, ${bsYear} BS`,
      readableNp: `${toNepaliDigits(bsDay)} ${bsMonthDef.np} ${toNepaliDigits(bsYear)} (${weekdayNp})`,
    },
    ad: {
      year: adYear,
      monthIndex: adMonth,
      monthEn: adMonthEn,
      day: adDay,
      weekdayIndex,
      weekdayEn,
      weekdayNp,
      iso: `${adYear}-${pad2(adMonth + 1)}-${pad2(adDay)}`,
      readableEn: `${adMonthEn} ${adDay}, ${adYear} AD`,
    },
  };
}

export function convertBStoAD(
  year: number,
  monthIndex: number,
  day: number,
): { ok: true; result: ConvertedDateResult } | { ok: false; error: string } {
  if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || !Number.isInteger(day)) {
    return { ok: false, error: 'Please enter valid whole numbers for year, month, and day.' };
  }
  if (year < SUPPORTED_BS_MIN_YEAR || year > SUPPORTED_BS_MAX_YEAR) {
    return {
      ok: false,
      error: `BS year ${year} is outside the supported range (${SUPPORTED_BS_MIN_YEAR} to ${SUPPORTED_BS_MAX_YEAR} BS).`,
    };
  }
  if (monthIndex < 0 || monthIndex > 11) {
    return { ok: false, error: 'Please select a valid Nepali month (Baisakh to Chaitra).' };
  }
  const maxDays = getDaysInBSMonth(year, monthIndex);
  if (maxDays === null || day < 1 || day > maxDays) {
    const monthName = BS_MONTHS[monthIndex]?.en ?? 'this month';
    return {
      ok: false,
      error: `${monthName} ${year} BS has ${maxDays ?? 30} days. Please enter a day between 1 and ${maxDays ?? 30}.`,
    };
  }

  try {
    const nd = new NepaliDate(year, monthIndex, day);
    return { ok: true, result: buildResult(nd) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to convert this BS date.',
    };
  }
}

export function convertADtoBS(
  adIso: string,
): { ok: true; result: ConvertedDateResult } | { ok: false; error: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(adIso.trim());
  if (!match) {
    return { ok: false, error: 'Please enter a valid AD date in YYYY-MM-DD format.' };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return { ok: false, error: 'That calendar date does not exist in the Gregorian calendar.' };
  }

  if (adIso < SUPPORTED_AD_MIN || adIso > SUPPORTED_AD_MAX) {
    return {
      ok: false,
      error: `AD date ${adIso} is outside the supported range (${SUPPORTED_AD_MIN} to ${SUPPORTED_AD_MAX}).`,
    };
  }

  try {
    const nd = new NepaliDate(dt);
    return { ok: true, result: buildResult(nd) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to convert this AD date.',
    };
  }
}

export function getTodayADIso(): string {
  const now = new Date();
  const iso = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  if (iso < SUPPORTED_AD_MIN) return SUPPORTED_AD_MIN;
  if (iso > SUPPORTED_AD_MAX) return SUPPORTED_AD_MAX;
  return iso;
}

export function getTodayBS(): { year: number; monthIndex: number; day: number } {
  const iso = getTodayADIso();
  const res = convertADtoBS(iso);
  if (res.ok) {
    return {
      year: res.result.bs.year,
      monthIndex: res.result.bs.monthIndex,
      day: res.result.bs.day,
    };
  }
  return { year: 2081, monthIndex: 0, day: 1 };
}
