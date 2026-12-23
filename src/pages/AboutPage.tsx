import { PLANNED_TOOLS } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { useSEO } from '../hooks/useSEO';

export function AboutPage() {
  const { t } = useLanguage();

  useSEO({
    title: t.meta.aboutTitle,
    description: t.meta.aboutDescription,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      <header>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.aboutHeading}
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.aboutLead}
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="clay-surface rounded-2xl p-6 border border-[#E6E8F5] dark:border-[#272A40]">
          <h2 className="font-display font-bold text-lg text-[#14162B] dark:text-[#F3F4FC]">
            {t.pages.aboutCard1Title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C6180] dark:text-[#9CA1C0]">
            {t.pages.aboutCard1Desc}
          </p>
        </div>

        <div className="clay-surface rounded-2xl p-6 border border-[#E6E8F5] dark:border-[#272A40]">
          <h2 className="font-display font-bold text-lg text-[#14162B] dark:text-[#F3F4FC]">
            {t.pages.aboutCard2Title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C6180] dark:text-[#9CA1C0]">
            {t.pages.aboutCard2Desc}
          </p>
        </div>
      </section>

      <section className="pt-8 border-t border-[#E6E8F5] dark:border-[#24273C]">
        <h2 className="font-display font-bold text-2xl text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.plannedHeading}
        </h2>
        <p className="mt-2 text-sm text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.plannedDesc}
        </p>
        <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {PLANNED_TOOLS.map((item) => {
            const cat = t.categories[item.categoryId];
            const locPlanned = t.plannedTools[item.name] ?? {
              name: item.name,
              description: item.description,
            };
            return (
              <li
                key={item.name}
                className="rounded-2xl p-4 bg-white dark:bg-[#161826] border border-[#E5E7F5] dark:border-[#262A42]"
              >
                <div className="text-xs text-[#6C4DFF] dark:text-[#A78BFA] mb-1">
                  {cat.name} · {t.common.planned}
                </div>
                <p className="font-display font-semibold text-base text-[#14162B] dark:text-[#F3F4FC]">
                  {locPlanned.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5C6180] dark:text-[#9CA1C0]">
                  {locPlanned.description}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="contact" className="pt-8 border-t border-[#E6E8F5] dark:border-[#24273C]">
        <h2 className="font-display font-bold text-2xl text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.contactHeading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.contactDesc}
        </p>
      </section>
    </div>
  );
}
