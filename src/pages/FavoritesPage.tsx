import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { getToolById, ToolDefinition } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { useSEO } from '../hooks/useSEO';
import { ToolCard } from '../components/ToolCard';

export function FavoritesPage() {
  const { favorites } = usePreferences();
  const { t } = useLanguage();

  useSEO({
    title: t.meta.favoritesTitle,
    description: t.meta.favoritesDescription,
  });

  const favoriteTools = favorites
    .map((id) => getToolById(id))
    .filter((tool): tool is ToolDefinition => Boolean(tool));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl mb-9">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.favoritesHeading}
        </h1>
        <p className="mt-2 text-base text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.favoritesDesc}
        </p>
      </div>

      {favoriteTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {favoriteTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl p-12 text-center clay-surface border border-[#E6E8F5] dark:border-[#272A40]">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-[#FFF0F2] dark:bg-[#3A1E28] text-[#E14863] dark:text-[#FF8A9B] flex items-center justify-center">
            <Heart className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-display font-bold text-xl text-[#14162B] dark:text-[#F3F4FC]">
            {t.pages.favoritesEmptyTitle}
          </h2>
          <p className="mt-2 text-sm text-[#5C6180] dark:text-[#9CA1C0] max-w-md mx-auto">
            {t.pages.favoritesEmptyDesc}
          </p>
          <Link
            to="/tools"
            className="mt-6 clay-button-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white"
          >
            <span>{t.common.browseAllTools}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
