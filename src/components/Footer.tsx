import { Link } from 'react-router-dom';
import { CATEGORIES } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogoMark } from './ClayIcons';

export function Footer() {
  const { t, fmt } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-[#E5E7F4] dark:border-[#22253A] bg-white/70 dark:bg-[#121420] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandLogoMark className="w-8 h-8" />
              <span className="font-display font-extrabold text-lg tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
                {t.common.brandName}
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#5C6180] dark:text-[#9CA1C0] max-w-sm">
              {t.footer.description}
            </p>
            <p className="mt-3 text-xs text-[#6B708F] dark:text-[#868CAF]">
              {t.footer.browserNote}
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display font-semibold text-sm text-[#14162B] dark:text-[#F3F4FC] mb-4">
              {t.footer.categoriesHeading}
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/categories/${category.id}`}
                    className="text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors"
                  >
                    {t.categories[category.id].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display font-semibold text-sm text-[#14162B] dark:text-[#F3F4FC] mb-4">
              {t.footer.platformHeading}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/about"
                  className="text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors"
                >
                  {t.footer.about}
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors"
                >
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  to="/favorites"
                  className="text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors"
                >
                  {t.footer.savedFavorites}
                </Link>
              </li>
              <li>
                <Link
                  to="/about#contact"
                  className="text-[#5C6180] dark:text-[#9CA1C0] hover:text-[#6C4DFF] dark:hover:text-[#A78BFA] transition-colors"
                >
                  {t.footer.contact}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#ECEEF8] dark:border-[#202336] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B708F] dark:text-[#868CAF]">
          <p>{fmt(t.footer.rights, { year })}</p>
          <p>{t.footer.noLogin}</p>
        </div>
      </div>
    </footer>
  );
}
