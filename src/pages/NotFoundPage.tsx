import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSEO } from '../hooks/useSEO';

export function NotFoundPage() {
  const { t } = useLanguage();

  useSEO({
    title: t.meta.notFoundTitle,
    description: t.meta.notFoundDescription,
  });

  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="font-mono text-sm font-semibold text-[#6C4DFF] dark:text-[#A78BFA] mb-3">
        404
      </p>
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#14162B] dark:text-[#F3F4FC]">
        {t.pages.notFoundHeading}
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#5C6180] dark:text-[#9CA1C0]">
        {t.pages.notFoundDesc}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="clay-button-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.backToHome}</span>
        </Link>
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-[#E2E5F5] dark:border-[#2C3048] text-[#3F4462] dark:text-[#CBD0EA] hover:bg-[#F3F4FC] dark:hover:bg-[#22253A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.browseAllTools}</span>
        </Link>
      </div>
    </div>
  );
}
