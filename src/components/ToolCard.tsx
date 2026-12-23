import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart } from 'lucide-react';
import { ToolDefinition } from '../registry/tools';
import { useLanguage } from '../context/LanguageContext';
import { usePreferences } from '../context/PreferencesContext';
import { ToolClayIcon } from './ClayIcons';
import { TiltCard } from './TiltCard';

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const { isFavorite, toggleFavorite } = usePreferences();
  const { t, fmt } = useLanguage();
  const favorited = isFavorite(tool.id);
  const category = t.categories[tool.categoryId];
  const locTool = t.tools[tool.id];

  return (
    <TiltCard className="h-full">
      <div className="group relative h-full flex flex-col clay-surface rounded-2xl p-5 border border-[#E6E8F5] dark:border-[#272A40] transition-colors hover:border-[#6C4DFF]/45 dark:hover:border-[#A78BFA]/45">
        <div className="flex items-start justify-between gap-3 mb-4">
          <Link to={tool.path} className="shrink-0 focus-visible:rounded-xl" aria-label={locTool.name}>
            <ToolClayIcon toolId={tool.id} className="w-12 h-12 transition-transform duration-200 group-hover:scale-105" />
          </Link>
          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            aria-label={
              favorited
                ? fmt(t.common.removeFavoriteAria, { name: locTool.name })
                : fmt(t.common.addFavoriteAria, { name: locTool.name })
            }
            aria-pressed={favorited}
            className={`p-2 rounded-xl transition-colors shrink-0 cursor-pointer ${
              favorited
                ? 'text-[#E14863] bg-[#FFF0F2] dark:bg-[#3A1E28]'
                : 'text-[#898FA9] hover:text-[#E14863] hover:bg-[#F3F4FC] dark:text-[#7E84A4] dark:hover:text-[#FF7D8A] dark:hover:bg-[#23263B]'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
          </button>
        </div>

        <Link to={tool.path} className="flex-1 flex flex-col min-w-0">
          <div className="text-xs text-[#5C6180] dark:text-[#9CA1C0] mb-1">
            {category.name}
            {tool.processesFiles ? ` · ${t.common.browserLocal}` : ''}
          </div>
          <h3 className="font-display font-bold text-[17px] leading-snug text-[#14162B] dark:text-[#F3F4FC] group-hover:text-[#6C4DFF] dark:group-hover:text-[#A78BFA] transition-colors break-words">
            {locTool.name}
          </h3>
          <p className="text-sm leading-relaxed text-[#5C6180] dark:text-[#9CA1C0] mt-2 flex-1 break-words">
            {locTool.shortDescription}
          </p>
          <div className="mt-4 pt-3 border-t border-[#ECEDF7] dark:border-[#24273C] flex items-center justify-between text-xs font-semibold text-[#6C4DFF] dark:text-[#A78BFA]">
            <span>{t.common.openTool}</span>
            <ArrowUpRight
              className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </div>
        </Link>
      </div>
    </TiltCard>
  );
}
