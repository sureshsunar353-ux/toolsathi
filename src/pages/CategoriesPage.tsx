import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  getCategoryById,
  getToolsByCategory,
} from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { useSEO } from '../hooks/useSEO';
import { CategoryClayIcon } from '../components/ClayIcons';
import { ToolCard } from '../components/ToolCard';
import { NotFoundPage } from './NotFoundPage';

export function CategoriesPage() {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const { t } = useLanguage();
  const activeCategory = categoryId ? getCategoryById(categoryId as CategoryId) : undefined;
  const activeLoc = activeCategory ? t.categories[activeCategory.id] : undefined;

  useSEO({
    title: activeLoc ? `${activeLoc.name} — ${t.meta.toolTitleSuffix}` : t.meta.categoriesTitle,
    description: activeLoc ? activeLoc.description : t.meta.categoriesDescription,
  });

  if (categoryId && !activeCategory) {
    return <NotFoundPage />;
  }

  if (activeCategory && activeLoc) {
    const tools = getToolsByCategory(activeCategory.id);
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Link
          to="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.allCategories}</span>
        </Link>

        <div className="flex items-start gap-4 mb-9">
          <CategoryClayIcon categoryId={activeCategory.id} className="w-14 h-14 shrink-0" />
          <div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
              {activeLoc.name}
            </h1>
            <p className="mt-2 text-base text-[#5C6180] dark:text-[#9CA1C0] max-w-2xl">
              {activeLoc.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.categoriesHeading}
        </h1>
        <p className="mt-2 text-base text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.categoriesDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((category) => {
          const tools = getToolsByCategory(category.id);
          const locCat = t.categories[category.id];
          return (
            <Link
              key={category.id}
              to={`/categories/${category.id}`}
              className="group clay-surface rounded-3xl p-6 border border-[#E6E8F5] dark:border-[#272A40] hover:border-[#6C4DFF]/45 dark:hover:border-[#A78BFA]/45 transition-all hover:-translate-y-0.5 flex flex-col"
            >
              <CategoryClayIcon
                categoryId={category.id}
                className="w-13 h-13 mb-4 transition-transform duration-200 group-hover:scale-105"
              />
              <h2 className="font-display font-bold text-xl text-[#14162B] dark:text-[#F3F4FC] group-hover:text-[#6C4DFF] dark:group-hover:text-[#A78BFA] transition-colors">
                {locCat.name}
              </h2>
              <p className="mt-2 text-sm text-[#5C6180] dark:text-[#9CA1C0] leading-relaxed flex-1">
                {locCat.description}
              </p>
              <div className="mt-5 pt-4 border-t border-[#ECEEF8] dark:border-[#24273C] flex items-center justify-between text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA]">
                <span className="tabular-nums">
                  {tools.length} {tools.length === 1 ? t.common.tool : t.common.tools}
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
