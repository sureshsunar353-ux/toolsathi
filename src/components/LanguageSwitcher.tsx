import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES } from '../i18n';
import { useLanguage } from '../context/LanguageContext';

interface LanguageSwitcherProps {
  variant?: 'header' | 'mobile';
  onSelect?: () => void;
}

export function LanguageSwitcher({ variant = 'header', onSelect }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption = LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const choose = (code: typeof language) => {
    setLanguage(code);
    setOpen(false);
    onSelect?.();
  };

  if (variant === 'mobile') {
    return (
      <div className="pt-2 mt-2 border-t border-[#E5E7F4] dark:border-[#24273C]">
        <p className="px-4 pb-2 text-xs font-medium text-[#5C6180] dark:text-[#9CA1C0] flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.common.language}</span>
        </p>
        <div className="grid grid-cols-2 gap-2 px-2">
          {LANGUAGES.map((item) => {
            const active = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => choose(item.code)}
                aria-pressed={active}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#6C4DFF] text-white'
                    : 'bg-[#F3F4FC] dark:bg-[#1E2135] text-[#3F4462] dark:text-[#CBD0EA]'
                }`}
              >
                <span>{item.nativeLabel}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.common.language}: ${activeOption.nativeLabel}`}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold border border-[#E2E5F5] dark:border-[#2B2F48] bg-white/85 dark:bg-[#191B2C]/85 text-[#2D314A] dark:text-[#E5E8F7] hover:border-[#6C4DFF]/50 dark:hover:border-[#A78BFA]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-[#6C4DFF] dark:text-[#A78BFA] shrink-0" aria-hidden="true" />
        <span>{activeOption.nativeLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#757B99] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t.common.language}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 mt-2 w-40 rounded-2xl p-1.5 bg-white dark:bg-[#191B2C] border border-[#E2E5F5] dark:border-[#2C3048] shadow-[0_20px_44px_-16px_rgba(20,22,43,0.22)] dark:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.72)] z-50"
          >
            {LANGUAGES.map((item) => {
              const active = item.code === language;
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => choose(item.code)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F1EDFF] dark:bg-[#262148] text-[#6C4DFF] dark:text-[#A78BFA]'
                        : 'text-[#2D314A] dark:text-[#CBD0EA] hover:bg-[#F5F6FC] dark:hover:bg-[#22253A]'
                    }`}
                  >
                    <span className="whitespace-nowrap">{item.nativeLabel}</span>
                    {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
