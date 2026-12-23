import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { copyTextToClipboard } from '../utils/format';

function analyzeText(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const sentences = trimmed
    ? trimmed.split(/[.!?।]+/).filter((part) => part.trim().length > 0).length
    : 0;
  const paragraphs = trimmed
    ? text.split(/\n+/).filter((line) => line.trim().length > 0).length
    : 0;
  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;

  return { words, characters, charactersNoSpaces, sentences, paragraphs, readingMinutes };
}

function toTitleCase(input: string): string {
  return input.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

export default function WordCounterTool() {
  const { t } = useLanguage();
  const s = t.toolUI.wordCounter;

  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeText(text), [text]);

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.words}</p>
          <p className="mt-1 font-mono font-semibold text-2xl text-[#6C4DFF] dark:text-[#A78BFA] tabular-nums">
            {stats.words.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.characters}</p>
          <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
            {stats.characters.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.noSpaces}</p>
          <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
            {stats.charactersNoSpaces.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.sentences}</p>
          <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
            {stats.sentences.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.paragraphs}</p>
          <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
            {stats.paragraphs.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl p-4 bg-white dark:bg-[#141624] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0]">{s.readingTime}</p>
          <p className="mt-1 font-mono font-semibold text-2xl text-[#14162B] dark:text-[#F3F4FC] tabular-nums">
            {stats.readingMinutes > 0 ? `${stats.readingMinutes} ${s.min}` : `0 ${s.min}`}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="word-counter-input" className="block text-xs font-semibold text-[#4E5370] dark:text-[#B5BBD6] mb-2">
          {s.inputLabel}
        </label>
        <textarea
          id="word-counter-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={11}
          placeholder={s.placeholder}
          className="w-full rounded-2xl p-4 sm:p-5 text-base leading-relaxed bg-white dark:bg-[#141624] border border-[#DDE0F2] dark:border-[#2C304A] text-[#14162B] dark:text-[#F3F4FC] placeholder:text-[#868CA8] focus:border-[#6C4DFF] focus:ring-4 focus:ring-[#6C4DFF]/15 focus:outline-none resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((prev) => prev.toUpperCase())}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#F2F3FB] dark:bg-[#1E2135] text-[#2F3450] dark:text-[#CBD0EA] hover:bg-[#E7E5FF] hover:text-[#6C4DFF] dark:hover:bg-[#29244D] dark:hover:text-[#A78BFA] disabled:opacity-45 transition-colors cursor-pointer"
          >
            {s.uppercase}
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((prev) => prev.toLowerCase())}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#F2F3FB] dark:bg-[#1E2135] text-[#2F3450] dark:text-[#CBD0EA] hover:bg-[#E7E5FF] hover:text-[#6C4DFF] dark:hover:bg-[#29244D] dark:hover:text-[#A78BFA] disabled:opacity-45 transition-colors cursor-pointer"
          >
            {s.lowercase}
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((prev) => toTitleCase(prev))}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#F2F3FB] dark:bg-[#1E2135] text-[#2F3450] dark:text-[#CBD0EA] hover:bg-[#E7E5FF] hover:text-[#6C4DFF] dark:hover:bg-[#29244D] dark:hover:text-[#A78BFA] disabled:opacity-45 transition-colors cursor-pointer"
          >
            {s.titleCase}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={handleCopy}
            className="clay-button-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white disabled:opacity-45 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{s.copyText}</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText('')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#4E5370] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] disabled:opacity-45 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.common.clear}</span>
          </button>
        </div>
      </div>
      <p className="text-xs text-[#6B708F] dark:text-[#888EAE]">{s.note}</p>
    </div>
  );
}
