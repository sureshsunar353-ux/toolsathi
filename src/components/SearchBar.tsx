import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchTools, ToolDefinition } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { ToolClayIcon } from './ClayIcons';

interface SearchBarProps {
  placeholder?: string;
  size?: 'hero' | 'compact';
  autoFocus?: boolean;
  onQueryChange?: (query: string) => void;
  navigateOnSelect?: boolean;
}

export function SearchBar({
  placeholder,
  size = 'hero',
  autoFocus = false,
  onQueryChange,
  navigateOnSelect = true,
}: SearchBarProps) {
  const { t, fmt } = useLanguage();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const matches = useMemo(() => searchTools(query), [query]);
  const showDropdown = isOpen && (query.trim().length > 0 || activeIndex >= 0);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);
    setActiveIndex(-1);
    setIsOpen(true);
    onQueryChange?.(value);
  };

  const handleSelectTool = (tool: ToolDefinition) => {
    setIsOpen(false);
    setActiveIndex(-1);
    if (navigateOnSelect) {
      navigate(tool.path);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown && e.key === 'ArrowDown') {
      setIsOpen(true);
      setActiveIndex(0);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev + 1) % matches.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev - 1 + matches.length) % matches.length : -1));
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && matches[activeIndex]) {
        e.preventDefault();
        handleSelectTool(matches[activeIndex]);
      } else if (query.trim() && matches.length === 1) {
        e.preventDefault();
        handleSelectTool(matches[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  };

  const clearQuery = () => {
    setQuery('');
    setActiveIndex(-1);
    onQueryChange?.('');
    inputRef.current?.focus();
  };

  const isHero = size === 'hero';
  const resolvedPlaceholder =
    placeholder ?? (isHero ? t.hero.searchPlaceholder : t.search.compactPlaceholder);

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-3 w-full transition-shadow bg-white dark:bg-[#191B2C] border border-[#E2E5F5] dark:border-[#2C3048] ${
          isHero
            ? 'rounded-2xl px-4 sm:px-5 py-3.5 sm:py-4 shadow-[0_20px_48px_-22px_rgba(108,77,255,0.28)] dark:shadow-[0_22px_48px_-22px_rgba(0,0,0,0.7)] focus-within:border-[#6C4DFF] focus-within:ring-4 focus-within:ring-[#6C4DFF]/15'
            : 'rounded-xl px-3.5 py-2.5 shadow-sm focus-within:border-[#6C4DFF] focus-within:ring-3 focus-within:ring-[#6C4DFF]/15'
        }`}
      >
        <Search
          className={`shrink-0 text-[#6C4DFF] dark:text-[#A78BFA] ${isHero ? 'w-5 h-5' : 'w-4 h-4'}`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={resolvedPlaceholder}
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          aria-label={t.search.ariaLabel}
          className={`w-full bg-transparent text-[#14162B] dark:text-[#F3F4FC] placeholder:text-[#787E9C] dark:placeholder:text-[#7A80A3] focus:outline-none ${
            isHero ? 'text-base' : 'text-sm'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={clearQuery}
            aria-label={t.search.clearSearch}
            className="p-1.5 rounded-lg text-[#6C7290] hover:text-[#14162B] hover:bg-[#F1F3FC] dark:text-[#9CA1C0] dark:hover:text-white dark:hover:bg-[#262942] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="listbox"
            className="absolute z-40 left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#191B2C] border border-[#E2E5F5] dark:border-[#2C3048] shadow-[0_24px_56px_-18px_rgba(20,22,43,0.22)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            {matches.length > 0 ? (
              <ul className="max-h-80 overflow-y-auto py-2 divide-y divide-[#F0F1FA] dark:divide-[#24273C]">
                {matches.map((tool, index) => {
                  const category = t.categories[tool.categoryId];
                  const locTool = t.tools[tool.id];
                  const isActive = index === activeIndex;
                  return (
                    <li key={tool.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => handleSelectTool(tool)}
                        className={`w-full flex items-center gap-3.5 px-4 py-3 text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#F3F1FF] dark:bg-[#242142]'
                            : 'hover:bg-[#F7F8FE] dark:hover:bg-[#202338]'
                        }`}
                      >
                        <ToolClayIcon toolId={tool.id} className="w-10 h-10 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-display font-semibold text-sm text-[#14162B] dark:text-[#F3F4FC] truncate">
                            {locTool.name}
                          </div>
                          <div className="text-xs text-[#5C6180] dark:text-[#9CA1C0] truncate mt-0.5">
                            {category.name} · {locTool.shortDescription}
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isActive
                              ? 'text-[#6C4DFF] dark:text-[#A78BFA] translate-x-0.5'
                              : 'text-[#9BA1BD] dark:text-[#636885]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="px-5 py-8 text-center">
                <p className="font-display font-semibold text-sm text-[#14162B] dark:text-[#F3F4FC]">
                  {fmt(t.search.noToolsFound, { query })}
                </p>
                <p className="text-xs text-[#5C6180] dark:text-[#9CA1C0] mt-1.5">
                  {t.search.tryKeywords}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
