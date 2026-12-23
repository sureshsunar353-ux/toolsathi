import { useLanguage } from '../context/LanguageContext';
import { useSEO } from '../hooks/useSEO';

export function PrivacyPage() {
  const { t } = useLanguage();

  useSEO({
    title: t.meta.privacyTitle,
    description: t.meta.privacyDescription,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <header>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#14162B] dark:text-[#F3F4FC]">
          {t.pages.privacyHeading}
        </h1>
        <p className="mt-3 text-base text-[#5C6180] dark:text-[#9CA1C0]">
          {t.pages.privacyLead}
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#3F4462] dark:text-[#C5CBE6]">
        <section className="clay-surface rounded-2xl p-6 border border-[#E6E8F5] dark:border-[#272A40]">
          <h2 className="font-display font-bold text-lg text-[#14162B] dark:text-[#F3F4FC] mb-2">
            {t.pages.privacyCard1Title}
          </h2>
          <p>{t.pages.privacyCard1Desc}</p>
        </section>

        <section className="clay-surface rounded-2xl p-6 border border-[#E6E8F5] dark:border-[#272A40]">
          <h2 className="font-display font-bold text-lg text-[#14162B] dark:text-[#F3F4FC] mb-2">
            {t.pages.privacyCard2Title}
          </h2>
          <p>{t.pages.privacyCard2Desc}</p>
        </section>

        <section className="clay-surface rounded-2xl p-6 border border-[#E6E8F5] dark:border-[#272A40]">
          <h2 className="font-display font-bold text-lg text-[#14162B] dark:text-[#F3F4FC] mb-2">
            {t.pages.privacyCard3Title}
          </h2>
          <p>{t.pages.privacyCard3Desc}</p>
        </section>
      </div>
    </div>
  );
}
