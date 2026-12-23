import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface GradeRule {
  grade: string;
  point: number;
}

interface SubjectRow {
  id: string;
  name: string;
  creditHours: string;
  grade: string;
}

const DEFAULT_GRADE_RULES: GradeRule[] = [
  { grade: 'A+', point: 4.0 },
  { grade: 'A', point: 3.6 },
  { grade: 'B+', point: 3.2 },
  { grade: 'B', point: 2.8 },
  { grade: 'C+', point: 2.4 },
  { grade: 'C', point: 2.0 },
  { grade: 'D', point: 1.6 },
  { grade: 'NG', point: 0.0 },
];

function createRow(name = '', creditHours = '', grade = ''): SubjectRow {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    creditHours,
    grade,
  };
}

export default function GpaCalculatorTool() {
  const { t, fmt } = useLanguage();
  const s = t.toolUI.gpaCalculator;

  const [rows, setRows] = useState<SubjectRow[]>([createRow(), createRow(), createRow()]);
  const [gradeRules, setGradeRules] = useState<GradeRule[]>(DEFAULT_GRADE_RULES);
  const [showMapping, setShowMapping] = useState(false);

  const getStandingLabel = (gpa: number): string => {
    if (gpa >= 3.6) return s.standingAPlus;
    if (gpa >= 3.2) return s.standingA;
    if (gpa >= 2.8) return s.standingBPlus;
    if (gpa >= 2.4) return s.standingB;
    if (gpa >= 2.0) return s.standingCPlus;
    if (gpa >= 1.6) return s.standingC;
    if (gpa >= 1.2) return s.standingD;
    return s.standingNG;
  };

  const ruleMap = useMemo(() => {
    const map = new Map<string, number>();
    gradeRules.forEach((rule) => map.set(rule.grade, rule.point));
    return map;
  }, [gradeRules]);

  const calculation = useMemo(() => {
    if (rows.length === 0) {
      return { valid: false as const, message: s.errAddSubject };
    }

    let totalCredits = 0;
    let totalWeightedPoints = 0;
    const incompleteRows: number[] = [];

    rows.forEach((row, index) => {
      const credit = Number(row.creditHours);
      const hasCredit = row.creditHours.trim() !== '' && Number.isFinite(credit) && credit > 0;
      const hasGrade = row.grade !== '' && ruleMap.has(row.grade);

      if (!hasCredit || !hasGrade) {
        incompleteRows.push(index + 1);
      } else {
        const gp = ruleMap.get(row.grade) ?? 0;
        totalCredits += credit;
        totalWeightedPoints += gp * credit;
      }
    });

    if (incompleteRows.length > 0) {
      return {
        valid: false as const,
        message: fmt(s.errIncomplete, { rows: incompleteRows.join(', ') }),
      };
    }

    if (totalCredits <= 0) {
      return { valid: false as const, message: s.errZeroCredits };
    }

    return {
      valid: true as const,
      gpa: totalWeightedPoints / totalCredits,
      totalCredits,
      totalWeightedPoints,
    };
  }, [rows, ruleMap, s, fmt]);

  const updateRow = (id: string, patch: Partial<SubjectRow>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const addRow = () => setRows((prev) => [...prev, createRow()]);
  const removeRow = (id: string) => setRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));

  const updateGradePoint = (grade: string, rawVal: string) => {
    const val = Number(rawVal);
    if (!Number.isFinite(val) || val < 0 || val > 4) return;
    setGradeRules((prev) => prev.map((r) => (r.grade === grade ? { ...r, point: val } : r)));
  };

  const handleLoadExample = () => {
    setRows([
      createRow('Compulsory English', '4', 'A'),
      createRow('Compulsory Nepali', '3', 'B+'),
      createRow('Mathematics', '5', 'A+'),
      createRow('Physics', '5', 'A'),
      createRow('Chemistry', '5', 'B+'),
    ]);
  };

  const handleReset = () => {
    setRows([createRow(), createRow(), createRow()]);
    setGradeRules(DEFAULT_GRADE_RULES);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ECEDF7] dark:border-[#24273C]">
        <p className="text-xs sm:text-sm text-[#4E5370] dark:text-[#B5BBD6]">
          {s.formulaPrefix}{' '}
          <span className="font-mono font-semibold text-[#14162B] dark:text-[#F3F4FC]">
            {s.formula}
          </span>
        </p>
        <button
          type="button"
          onClick={handleLoadExample}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA] hover:underline cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{s.loadSample}</span>
        </button>
      </div>

      <div className="space-y-3">
        <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-1 text-xs font-semibold text-[#5C6180] dark:text-[#9CA1C0]">
          <div className="col-span-5">{s.subjectHeader}</div>
          <div className="col-span-3">{s.creditHeader}</div>
          <div className="col-span-3">{s.gradeHeader}</div>
          <div className="col-span-1 text-right">{s.removeHeader}</div>
        </div>

        {rows.map((row, idx) => (
          <div
            key={row.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-2xl p-3 sm:p-0 bg-white sm:bg-transparent dark:bg-[#141624] sm:dark:bg-transparent border sm:border-0 border-[#E5E7F5] dark:border-[#262A42]"
          >
            <div className="sm:col-span-5">
              <label htmlFor={`subj-${row.id}`} className="sm:sr-only block text-xs font-semibold mb-1 text-[#5C6180]">
                {s.subjectHeader}
              </label>
              <input
                id={`subj-${row.id}`}
                type="text"
                value={row.name}
                onChange={(e) => updateRow(row.id, { name: e.target.value })}
                placeholder={fmt(s.subjectPlaceholder, { num: idx + 1 })}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor={`credit-${row.id}`} className="sm:sr-only block text-xs font-semibold mb-1 text-[#5C6180]">
                {s.creditHeader}
              </label>
              <input
                id={`credit-${row.id}`}
                type="number"
                min={0.5}
                step={0.5}
                value={row.creditHours}
                onChange={(e) => updateRow(row.id, { creditHours: e.target.value })}
                placeholder={s.creditPlaceholder}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor={`grade-${row.id}`} className="sm:sr-only block text-xs font-semibold mb-1 text-[#5C6180]">
                {s.gradeHeader}
              </label>
              <select
                id={`grade-${row.id}`}
                value={row.grade}
                onChange={(e) => updateRow(row.id, { grade: e.target.value })}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC]"
              >
                <option value="">{s.selectGrade}</option>
                {gradeRules.map((rule) => (
                  <option key={rule.grade} value={rule.grade}>
                    {rule.grade} ({rule.point.toFixed(1)})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                disabled={rows.length === 1}
                aria-label={`${t.common.remove} ${idx + 1}`}
                className="p-2.5 rounded-xl text-[#6C7290] hover:text-[#E14863] hover:bg-[#FFF0F2] dark:text-[#9CA1C0] dark:hover:bg-[#3A1E28] disabled:opacity-30 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={addRow}
          className="clay-button-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{s.addSubject}</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{s.resetCalc}</span>
        </button>
      </div>

      {calculation.valid ? (
        <div className="rounded-2xl p-6 bg-gradient-to-br from-[#F4F2FF] to-[#EEF4FF] dark:from-[#1E1B39] dark:to-[#162039] border border-[#DDD8FA] dark:border-[#312E59] grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <p className="text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA]">{s.weightedGpa}</p>
            <p className="mt-1 font-display font-extrabold text-4xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
              {calculation.gpa.toFixed(2)}
            </p>
            <p className="mt-1 text-xs font-medium text-[#4E5370] dark:text-[#B6BCD8]">
              {getStandingLabel(calculation.gpa)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.totalCredits}</p>
            <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
              {calculation.totalCredits.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.weightedSum}</p>
            <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
              {calculation.totalWeightedPoints.toFixed(2)}
            </p>
          </div>
        </div>
      ) : (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl p-4 bg-[#FAFBFD] dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] text-sm text-[#5C6180] dark:text-[#9CA1C0]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#6C4DFF] dark:text-[#A78BFA]" aria-hidden="true" />
          <span>{calculation.message}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowMapping((prev) => !prev)}
          aria-expanded={showMapping}
          className="w-full flex items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-[#14162B] dark:text-[#F3F4FC] hover:bg-[#F7F8FE] dark:hover:bg-[#1B1E30] transition-colors cursor-pointer"
        >
          <span>{s.mappingToggle}</span>
          {showMapping ? (
            <ChevronUp className="w-4 h-4 text-[#5C6180]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#5C6180]" aria-hidden="true" />
          )}
        </button>

        {showMapping && (
          <div className="px-4 pb-4 pt-2 border-t border-[#ECEDF7] dark:border-[#24273C]">
            <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0] mb-3">{s.mappingNote}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {gradeRules.map((rule) => (
                <label
                  key={rule.grade}
                  className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 bg-[#F6F7FD] dark:bg-[#1C1F31] border border-[#E4E6F4] dark:border-[#2B2F47]"
                >
                  <span className="font-display font-bold text-sm text-[#14162B] dark:text-[#F3F4FC]">
                    {rule.grade}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    step={0.1}
                    value={rule.point}
                    onChange={(e) => updateGradePoint(rule.grade, e.target.value)}
                    aria-label={`Grade point for ${rule.grade}`}
                    className="w-16 rounded-lg px-2 py-1 text-right text-sm font-mono tabular-nums bg-white dark:bg-[#121422] border border-[#DDE0F2] dark:border-[#2E324C] text-[#14162B] dark:text-[#F3F4FC]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
