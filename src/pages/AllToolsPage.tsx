import { useMemo, useState } from 'react';
import { CATEGORIES, CategoryId, searchTools, TOOLS } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { useSEO } from '../hooks/useSEO';
import { SearchBar } from '../components/SearchBar';
import { ToolCard } from '../components/ToolCard';

export function AllToolsPage() {
  const { t, fmt } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | CategoryId>('all');

  useSEO({
    title: t.meta.allToolsTitle,
    description: t.meta.allToolsDescription,
  });

  const results = useMemo(() => {
    const matched = searchTools(query);
    if (category === 'all') return matched;
    return matched.filter((tool) => tool.categoryId === category);
  }, [query, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.allToolsHeading}
        </h1>
        <p className="mt-2 text-base text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.allToolsDesc}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="w-full lg:max-w-md">
          <SearchBar size="compact" onQueryChange={setQuery} />
        </div>

        <div
          role="tablist"
          aria-label={t.pages.allToolsHeading}
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#EEF0FA] dark:bg-[#191B2C] border border-[#E2E5F4] dark:border-[#262A40]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'all'}
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              category === 'all'
                ? 'bg-white dark:bg-[#2A2D46] text-[#6C4DFF] dark:text-white shadow-sm'
                : 'text-[#545A78] dark:text-[#A4A9C7] hover:text-[#14162B] dark:hover:text-white'
            }`}
          >
            {fmt(t.common.allCount, { count: TOOLS.length })}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                category === cat.id
                  ? 'bg-white dark:bg-[#2A2D46] text-[#6C4DFF] dark:text-white shadow-sm'
                  : 'text-[#545A78] dark:text-[#A4A9C7] hover:text-[#14162B] dark:hover:text-white'
              }`}
            >
              {t.categories[cat.id].shortName}
            </button>
          ))}
        </div>
      </div>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {results.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl p-12 text-center bg-white dark:bg-[#161826] border border-[#E5E7F5] dark:border-[#262A42]">
          <p className="font-display font-bold text-lg text-[#14162B] dark:text-[#F3F4FC]">
            {t.common.noResults}
          </p>
          <p className="mt-1.5 text-sm text-[#5C6180] dark:text-[#9CA1C0]">
            {t.common.noResultsHint}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-5 clay-button-primary px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            {t.common.showAllTools}
          </button>
        </div>
      )}
    </div>
  );
}
