import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Clock, Lock, Sparkles, Zap } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  getToolById,
  getToolsByCategory,
  ToolDefinition,
  TOOLS,
} from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { useSEO } from '../hooks/useSEO';
import {
  CategoryClayIcon,
  HeroCalcObject,
  HeroCalendarObject,
  HeroImageObject,
  HeroPdfObject,
} from '../components/ClayIcons';
import { SearchBar } from '../components/SearchBar';
import { ToolCard } from '../components/ToolCard';

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | CategoryId>('all');
  const { recentIds, clearRecent } = usePreferences();
  const { t, fmt } = useLanguage();

  useSEO({
    title: t.meta.homeTitle,
    description: t.meta.homeDescription,
  });

  const popularTools = useMemo(() => TOOLS.filter((tool) => tool.popular), []);
  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => getToolById(id))
        .filter((tool): tool is ToolDefinition => Boolean(tool)),
    [recentIds],
  );

  const filteredTools = useMemo(
    () => (selectedCategory === 'all' ? TOOLS : getToolsByCategory(selectedCategory)),
    [selectedCategory],
  );

  const scrollToTools = () => {
    const el = document.getElementById('browse-tools');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden hero-mesh pt-12 pb-16 sm:pt-20 sm:pb-24">
        {/* Decorative floating 3D clay objects */}
        <div className="pointer-events-none select-none hidden lg:block" aria-hidden="true">
          <motion.div
            animate={{ y: [0, -12, 0], rotate: [-6, -3, -6] }}
            transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-14 left-[6%] xl:left-[9%] opacity-95"
          >
            <HeroPdfObject className="w-24 h-28" />
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0], rotate: [7, 4, 7] }}
            transition={{ duration: 7.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="absolute top-16 right-[5%] xl:right-[9%] opacity-95"
          >
            <HeroImageObject className="w-28 h-24" />
          </motion.div>

          <motion.div
            animate={{ y: [0, 11, 0], rotate: [5, 8, 5] }}
            transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute bottom-14 left-[9%] xl:left-[12%] opacity-95"
          >
            <HeroCalendarObject className="w-24 h-24" />
          </motion.div>

          <motion.div
            animate={{ y: [0, -13, 0], rotate: [-5, -8, -5] }}
            transition={{ duration: 7.6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            className="absolute bottom-12 right-[8%] xl:right-[12%] opacity-95"
          >
            <HeroCalcObject className="w-24 h-28" />
          </motion.div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs sm:text-sm font-medium text-[#6C4DFF] dark:text-[#A78BFA] mb-4">
              {t.common.tagline}
            </p>
            <h1 className="font-display font-extrabold text-[clamp(2rem,4.8vw,3.75rem)] leading-[1.14] tracking-tight text-[#14162B] dark:text-[#F3F4FC] text-balance">
              {t.hero.heading}
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#555A78] dark:text-[#AAB0CE] max-w-2xl mx-auto text-balance">
              {t.hero.subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 max-w-2xl mx-auto"
          >
            <SearchBar size="hero" />
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={scrollToTools}
                className="clay-button-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.exploreTools}</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-white/80 dark:bg-[#191B2C]/80 border border-[#E2E5F5] dark:border-[#2C3048] text-[#2A2E47] dark:text-[#E5E7F5] hover:border-[#6C4DFF]/45 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.hero.viewDirectory}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          {/* Compact mobile/tablet 3D preview strip */}
          <div className="mt-10 flex items-center justify-center gap-4 lg:hidden" aria-hidden="true">
            <HeroPdfObject className="w-14 h-16" />
            <HeroImageObject className="w-16 h-14" />
            <HeroCalendarObject className="w-14 h-14" />
            <HeroCalcObject className="w-14 h-16" />
          </div>
        </div>
      </section>

      {/* Recently Used Tools */}
      {recentTools.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#6C4DFF] dark:text-[#A78BFA]" aria-hidden="true" />
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#14162B] dark:text-[#F3F4FC]">
                {t.home.recentlyUsed}
              </h2>
            </div>
            <button
              type="button"
              onClick={clearRecent}
              className="text-xs font-medium text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors cursor-pointer"
            >
              {t.home.clearHistory}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentTools.slice(0, 4).map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
              {t.home.exploreByCategory}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#5C6180] dark:text-[#9CA1C0]">
              {t.home.exploreByCategoryDesc}
            </p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-semibold text-[#6C4DFF] dark:text-[#A78BFA] inline-flex items-center gap-1 hover:gap-2 transition-all whitespace-nowrap shrink-0"
          >
            <span>{t.home.allCategoriesLink}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
          {CATEGORIES.map((category, idx) => {
            const count = getToolsByCategory(category.id).length;
            const locCat = t.categories[category.id];
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
              >
                <Link
                  to={`/categories/${category.id}`}
                  className="group h-full flex flex-col items-start clay-surface rounded-2xl p-4 border border-[#E6E8F5] dark:border-[#272A40] hover:border-[#6C4DFF]/45 dark:hover:border-[#A78BFA]/45 transition-all hover:-translate-y-0.5"
                >
                  <CategoryClayIcon
                    categoryId={category.id}
                    className="w-11 h-11 mb-3 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
                  />
                  <h3 className="font-display font-bold text-sm text-[#14162B] dark:text-[#F3F4FC] group-hover:text-[#6C4DFF] dark:group-hover:text-[#A78BFA] transition-colors break-words">
                    {locCat.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#5C6180] dark:text-[#9CA1C0] tabular-nums">
                    {count} {count === 1 ? t.common.tool : t.common.tools}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Popular Tools Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="mb-7">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
            {t.home.popularTools}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#5C6180] dark:text-[#9CA1C0]">
            {t.home.popularToolsDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Browse All Tools with Filter Tabs */}
      <section id="browse-tools" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
              {t.home.browseAllTools}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#5C6180] dark:text-[#9CA1C0]">
              {t.home.browseAllToolsDesc}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.home.browseAllTools}
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#EEF0FA] dark:bg-[#191B2C] border border-[#E2E5F4] dark:border-[#262A40]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-white dark:bg-[#2A2D46] text-[#6C4DFF] dark:text-white shadow-sm'
                  : 'text-[#545A78] dark:text-[#A4A9C7] hover:text-[#14162B] dark:hover:text-white'
              }`}
            >
              {fmt(t.common.allCount, { count: TOOLS.length })}
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === category.id
                    ? 'bg-white dark:bg-[#2A2D46] text-[#6C4DFF] dark:text-white shadow-sm'
                    : 'text-[#545A78] dark:text-[#A4A9C7] hover:text-[#14162B] dark:hover:text-white'
                }`}
              >
                {t.categories[category.id].shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Honest Principles Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-[#E6E8F5] dark:border-[#24273C] pt-12">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EEEBFF] dark:bg-[#252145] text-[#6C4DFF] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
                {t.home.principle1Title}
              </h3>
              <p className="mt-1 text-sm text-[#5C6180] dark:text-[#9CA1C0] leading-relaxed">
                {t.home.principle1Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E8F1FF] dark:bg-[#1B2742] text-[#477BFF] dark:text-[#7DA5FF] flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
                {t.home.principle2Title}
              </h3>
              <p className="mt-1 text-sm text-[#5C6180] dark:text-[#9CA1C0] leading-relaxed">
                {t.home.principle2Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E6FAF2] dark:bg-[#153328] text-[#10B981] dark:text-[#34D399] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#14162B] dark:text-[#F3F4FC]">
                {t.home.principle3Title}
              </h3>
              <p className="mt-1 text-sm text-[#5C6180] dark:text-[#9CA1C0] leading-relaxed">
                {t.home.principle3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
