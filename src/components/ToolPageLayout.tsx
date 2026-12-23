import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Heart, ShieldCheck } from 'lucide-react';
import { getToolById, ToolDefinition } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { useSEO } from '../hooks/useSEO';
import { ToolClayIcon } from './ClayIcons';
import { ToolCard } from './ToolCard';

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolPageLayout({ tool, children }: ToolPageLayoutProps) {
  const { isFavorite, toggleFavorite, recordRecent } = usePreferences();
  const { t, fmt } = useLanguage();
  const category = t.categories[tool.categoryId];
  const locTool = t.tools[tool.id];
  const favorited = isFavorite(tool.id);

  useSEO({
    title: `${locTool.name} — ${t.meta.toolTitleSuffix}`,
    description: locTool.shortDescription,
  });

  useEffect(() => {
    recordRecent(tool.id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [tool.id, recordRecent]);

  const relatedTools = tool.relatedIds
    .map((id) => getToolById(id))
    .filter((item): item is ToolDefinition => Boolean(item));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#5C6180] dark:text-[#9CA1C0]">
          <li>
            <Link to="/" className="hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors">
              {t.common.home}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li>
            <Link
              to={`/categories/${tool.categoryId}`}
              className="hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors"
            >
              {category.name}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li className="font-medium text-[#14162B] dark:text-[#F3F4FC]" aria-current="page">
            {locTool.name}
          </li>
        </ol>
      </nav>

      {/* Tool Heading */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 mb-8">
        <div className="flex items-start gap-4 min-w-0">
          <ToolClayIcon toolId={tool.id} className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" />
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC] text-balance break-words">
              {locTool.name}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5C6180] dark:text-[#9CA1C0] max-w-2xl leading-relaxed">
              {locTool.longDescription}
            </p>
            {tool.processesFiles && tool.id !== 'qr-code-generator' && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#10B981] dark:text-[#34D399]">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.common.processedInBrowser}</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(tool.id)}
          aria-pressed={favorited}
          className={`self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            favorited
              ? 'border-[#F7B7C3] bg-[#FFF0F2] text-[#C82D49] dark:border-[#632939] dark:bg-[#331823] dark:text-[#FF8A9B]'
              : 'border-[#E2E5F5] bg-white text-[#3F4462] hover:border-[#6C4DFF]/50 hover:text-[#6C4DFF] dark:border-[#2B2F48] dark:bg-[#191B2C] dark:text-[#CBD0EA] dark:hover:border-[#A78BFA]/50 dark:hover:text-[#A78BFA]'
          }`}
        >
          <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
          <span>{favorited ? t.common.favorited : t.common.saveTool}</span>
        </button>
      </div>

      {/* Main Tool Workspace */}
      <section className="clay-surface rounded-3xl p-4 sm:p-8 border border-[#E6E8F5] dark:border-[#272A40]">
        {children}
      </section>

      {/* How to use */}
      <section className="mt-12 pt-10 border-t border-[#E6E8F5] dark:border-[#24273C]">
        <h2 className="font-display font-bold text-xl text-[#14162B] dark:text-[#F3F4FC] mb-5">
          {fmt(t.common.howToUse, { name: locTool.name })}
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {locTool.howToUse.map((step, index) => (
            <li
              key={index}
              className="flex items-start gap-3.5 rounded-2xl p-4 bg-white dark:bg-[#171929] border border-[#E8EAF6] dark:border-[#25283E]"
            >
              <span className="w-7 h-7 rounded-lg bg-[#EEEBFF] dark:bg-[#272249] text-[#6C4DFF] dark:text-[#A78BFA] font-display font-bold text-sm flex items-center justify-center shrink-0 tabular-nums">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#4E5370] dark:text-[#B6BCD8]">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Related tools */}
      {relatedTools.length > 0 && (
        <section className="mt-12 pt-10 border-t border-[#E6E8F5] dark:border-[#24273C]">
          <h2 className="font-display font-bold text-xl text-[#14162B] dark:text-[#F3F4FC] mb-5">
            {t.common.relatedTools}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.id} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
