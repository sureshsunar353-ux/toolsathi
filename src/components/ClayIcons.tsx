import { useId } from 'react';
import { CategoryId, ToolId } from '../registry/tools';

interface IconProps {
  className?: string;
}

export function BrandLogoMark({ className = 'w-8 h-8' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bg`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B6DFF" />
          <stop offset="55%" stopColor="#6C4DFF" />
          <stop offset="100%" stopColor="#477BFF" />
        </linearGradient>
        <linearGradient id={`${uid}-shine`} x1="12" y1="6" x2="38" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill={`url(#${uid}-bg)`} />
      <rect x="6" y="6" width="52" height="24" rx="14" fill={`url(#${uid}-shine)`} />
      <rect x="17" y="17" width="13" height="13" rx="4.5" fill="#FFFFFF" />
      <rect x="34" y="17" width="13" height="13" rx="4.5" fill="#E6E1FF" />
      <rect x="17" y="34" width="13" height="13" rx="4.5" fill="#CFE4FF" />
      <circle cx="40.5" cy="40.5" r="6.5" fill="#FFFFFF" />
    </svg>
  );
}

interface ClayBaseProps {
  id: string;
  from: string;
  to: string;
  shadow: string;
  children: React.ReactNode;
  className?: string;
}

function ClayPlate({ id, from, to, shadow, children, className = 'w-12 h-12' }: ClayBaseProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-base`} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
        <linearGradient id={`${id}-gloss`} x1="12" y1="4" x2="40" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-inner`} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor={shadow} floodOpacity="0.34" />
        </filter>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill={`url(#${id}-base)`} />
      <rect x="4" y="4" width="56" height="28" rx="16" fill={`url(#${id}-gloss)`} />
      <rect
        x="4.75"
        y="4.75"
        width="54.5"
        height="54.5"
        rx="17.25"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      <g filter={`url(#${id}-inner)`}>{children}</g>
    </svg>
  );
}

export function ToolClayIcon({ toolId, className = 'w-12 h-12' }: { toolId: ToolId; className?: string }) {
  const uid = useId();
  switch (toolId) {
    case 'image-to-pdf':
      return (
        <ClayPlate id={uid} from="#FF7D8A" to="#E14863" shadow="#6B1427" className={className}>
          <rect x="17" y="15" width="23" height="30" rx="5" fill="#FFFFFF" />
          <path d="M21 37l5.5-6 4 4.5 3-3.5L36 37H21z" fill="#FF7D8A" />
          <circle cx="24" cy="24" r="2.6" fill="#FFB3BA" />
          <rect x="29" y="25" width="20" height="24" rx="5" fill="#FFE3E6" />
          <rect x="33" y="32" width="12" height="2.8" rx="1.4" fill="#E14863" />
          <rect x="33" y="38" width="9" height="2.8" rx="1.4" fill="#E14863" opacity="0.7" />
        </ClayPlate>
      );
    case 'merge-pdf':
      return (
        <ClayPlate id={uid} from="#906DFF" to="#5E42E8" shadow="#27166B" className={className}>
          <rect x="15" y="17" width="20" height="26" rx="5" fill="#DCD4FF" />
          <rect x="22" y="14" width="20" height="26" rx="5" fill="#EFEBFF" />
          <rect x="29" y="21" width="20" height="27" rx="5" fill="#FFFFFF" />
          <rect x="34" y="29" width="10" height="2.8" rx="1.4" fill="#6C4DFF" />
          <rect x="34" y="35" width="10" height="2.8" rx="1.4" fill="#A78BFA" />
          <circle cx="22" cy="43" r="5" fill="#477BFF" />
          <path d="M20 43h4M22 41v4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </ClayPlate>
      );
    case 'image-compressor':
      return (
        <ClayPlate id={uid} from="#5E95FF" to="#3B6BF0" shadow="#17327A" className={className}>
          <rect x="15" y="18" width="34" height="28" rx="7" fill="#FFFFFF" />
          <circle cx="25" cy="27" r="3.5" fill="#93C5FD" />
          <path d="M19 41l8-9 6 6.5 4.5-5L45 41H19z" fill="#477BFF" />
          <path d="M32 10v10m0 0l-3.5-3.5M32 20l3.5-3.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </ClayPlate>
      );
    case 'image-resizer':
      return (
        <ClayPlate id={uid} from="#38BDF8" to="#2B72FF" shadow="#123A78" className={className}>
          <rect x="16" y="16" width="32" height="32" rx="7" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="22" y="22" width="16" height="16" rx="4" fill="#60A5FA" />
          <path d="M40 16h8v8M24 48h-8v-8" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 22l-5 5M42 22h-4M42 22v4" stroke="#1D4ED8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </ClayPlate>
      );
    case 'word-counter':
      return (
        <ClayPlate id={uid} from="#34D399" to="#0E9F6E" shadow="#064E3B" className={className}>
          <rect x="16" y="14" width="32" height="36" rx="7" fill="#FFFFFF" />
          <rect x="22" y="22" width="20" height="3.2" rx="1.6" fill="#10B981" />
          <rect x="22" y="29" width="16" height="3.2" rx="1.6" fill="#6EE7B7" />
          <rect x="22" y="36" width="11" height="3.2" rx="1.6" fill="#6EE7B7" />
          <rect x="36" y="34" width="9" height="9" rx="3" fill="#059669" />
          <path d="M39 38.5h3" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </ClayPlate>
      );
    case 'nepali-date-converter':
      return (
        <ClayPlate id={uid} from="#805BFF" to="#5B3FE6" shadow="#2A166C" className={className}>
          <rect x="15" y="18" width="34" height="31" rx="7" fill="#FFFFFF" />
          <path d="M15 25a7 7 0 017-7h20a7 7 0 017 7v4H15v-4z" fill="#E14863" />
          <rect x="23" y="13" width="4" height="9" rx="2" fill="#EDE9FE" />
          <rect x="37" y="13" width="4" height="9" rx="2" fill="#EDE9FE" />
          <text
            x="32"
            y="43"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#4C2FC4"
            fontFamily="sans-serif"
          >
            BS
          </text>
        </ClayPlate>
      );
    case 'gpa-calculator':
      return (
        <ClayPlate id={uid} from="#F472B6" to="#A855F7" shadow="#581C87" className={className}>
          <path d="M32 16l19 9-19 9-19-9 19-9z" fill="#FFFFFF" />
          <path d="M21 31v9c0 3 4.9 6 11 6s11-3 11-6v-9l-11 5.2L21 31z" fill="#FDE7F3" />
          <path d="M48 26v13" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="40" r="2.8" fill="#FDE047" />
        </ClayPlate>
      );
    case 'percentage-calculator':
      return (
        <ClayPlate id={uid} from="#FBBF24" to="#F97316" shadow="#7C2D12" className={className}>
          <rect x="16" y="16" width="32" height="32" rx="9" fill="#FFFFFF" />
          <line x1="24" y1="40" x2="40" y2="24" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
          <circle cx="25" cy="25" r="4.2" fill="#F59E0B" />
          <circle cx="39" cy="39" r="4.2" fill="#EA580C" />
        </ClayPlate>
      );
    case 'qr-code-generator':
      return (
        <ClayPlate id={uid} from="#7D5CFF" to="#477BFF" shadow="#1E2068" className={className}>
          <rect x="15" y="15" width="34" height="34" rx="8" fill="#FFFFFF" />
          {/* Top-left finder */}
          <rect x="19.5" y="19.5" width="10" height="10" rx="2.4" fill="#6C4DFF" />
          <rect x="22" y="22" width="5" height="5" rx="1.2" fill="#FFFFFF" />
          <rect x="23.4" y="23.4" width="2.2" height="2.2" rx="0.6" fill="#6C4DFF" />
          {/* Top-right finder */}
          <rect x="34.5" y="19.5" width="10" height="10" rx="2.4" fill="#477BFF" />
          <rect x="37" y="22" width="5" height="5" rx="1.2" fill="#FFFFFF" />
          <rect x="38.4" y="23.4" width="2.2" height="2.2" rx="0.6" fill="#477BFF" />
          {/* Bottom-left finder */}
          <rect x="19.5" y="34.5" width="10" height="10" rx="2.4" fill="#477BFF" />
          <rect x="22" y="37" width="5" height="5" rx="1.2" fill="#FFFFFF" />
          <rect x="23.4" y="38.4" width="2.2" height="2.2" rx="0.6" fill="#477BFF" />
          {/* Data modules */}
          <rect x="34.5" y="34.5" width="4.2" height="4.2" rx="1.1" fill="#6C4DFF" />
          <rect x="40.3" y="34.5" width="4.2" height="4.2" rx="1.1" fill="#A78BFA" />
          <rect x="34.5" y="40.3" width="4.2" height="4.2" rx="1.1" fill="#A78BFA" />
          <rect x="40.3" y="40.3" width="4.2" height="4.2" rx="1.1" fill="#6C4DFF" />
        </ClayPlate>
      );
  }
}

export function CategoryClayIcon({ categoryId, className = 'w-11 h-11' }: { categoryId: CategoryId; className?: string }) {
  const uid = useId();
  switch (categoryId) {
    case 'pdf':
      return (
        <ClayPlate id={uid} from="#FF7D8A" to="#E14863" shadow="#6B1427" className={className}>
          <rect x="18" y="14" width="28" height="36" rx="6" fill="#FFFFFF" />
          <rect x="24" y="23" width="16" height="3.2" rx="1.6" fill="#E14863" />
          <rect x="24" y="30" width="16" height="3.2" rx="1.6" fill="#FDA4AF" />
          <rect x="24" y="37" width="10" height="3.2" rx="1.6" fill="#FDA4AF" />
        </ClayPlate>
      );
    case 'image':
      return (
        <ClayPlate id={uid} from="#5E95FF" to="#3B6BF0" shadow="#17327A" className={className}>
          <rect x="15" y="17" width="34" height="30" rx="7" fill="#FFFFFF" />
          <circle cx="25" cy="27" r="3.6" fill="#93C5FD" />
          <path d="M19 41l9-10 6 6.5 4.5-4.5L45 41H19z" fill="#477BFF" />
        </ClayPlate>
      );
    case 'utility':
      return (
        <ClayPlate id={uid} from="#7D5CFF" to="#477BFF" shadow="#1E2068" className={className}>
          <rect x="16" y="16" width="14" height="14" rx="4.5" fill="#FFFFFF" />
          <rect x="34" y="16" width="14" height="14" rx="4.5" fill="#DDD6FE" />
          <rect x="16" y="34" width="14" height="14" rx="4.5" fill="#BFDBFE" />
          <circle cx="41" cy="41" r="7" fill="#FFFFFF" />
        </ClayPlate>
      );
    case 'text':
      return (
        <ClayPlate id={uid} from="#34D399" to="#0E9F6E" shadow="#064E3B" className={className}>
          <rect x="16" y="16" width="32" height="32" rx="8" fill="#FFFFFF" />
          <path d="M23 24h18M32 24v16" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
        </ClayPlate>
      );
    case 'calculators':
      return (
        <ClayPlate id={uid} from="#FBBF24" to="#F97316" shadow="#7C2D12" className={className}>
          <rect x="18" y="14" width="28" height="36" rx="7" fill="#FFFFFF" />
          <rect x="23" y="20" width="18" height="7" rx="2.5" fill="#FDE68A" />
          <circle cx="26" cy="34" r="2.6" fill="#F97316" />
          <circle cx="32" cy="34" r="2.6" fill="#F59E0B" />
          <circle cx="38" cy="34" r="2.6" fill="#F59E0B" />
          <circle cx="26" cy="42" r="2.6" fill="#F59E0B" />
          <rect x="30" y="39.5" width="10.5" height="5" rx="2.5" fill="#EA580C" />
        </ClayPlate>
      );
    case 'nepali':
      return (
        <ClayPlate id={uid} from="#805BFF" to="#5B3FE6" shadow="#2A166C" className={className}>
          <rect x="15" y="18" width="34" height="30" rx="7" fill="#FFFFFF" />
          <path d="M15 25a7 7 0 017-7h20a7 7 0 017 7v4H15v-4z" fill="#E14863" />
          <circle cx="25" cy="38" r="2.5" fill="#6C4DFF" />
          <circle cx="32" cy="38" r="2.5" fill="#A78BFA" />
          <circle cx="39" cy="38" r="2.5" fill="#6C4DFF" />
        </ClayPlate>
      );
    case 'student':
      return (
        <ClayPlate id={uid} from="#F472B6" to="#A855F7" shadow="#581C87" className={className}>
          <path d="M32 16l18 8.5-18 8.5-18-8.5L32 16z" fill="#FFFFFF" />
          <path d="M21 30.5v8.5c0 2.8 4.9 5.5 11 5.5s11-2.7 11-5.5v-8.5l-11 5.2-11-5.2z" fill="#FDE7F3" />
        </ClayPlate>
      );
  }
}

export function HeroPdfObject({ className = 'w-24 h-28' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 120 140" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-doc`} x1="12" y1="8" x2="108" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EAE6FF" />
        </linearGradient>
        <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="60" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF7A8A" />
          <stop offset="100%" stopColor="#E14863" />
        </linearGradient>
        <filter id={`${uid}-sh`} x="-10%" y="-6%" width="124%" height="122%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#4E35B3" floodOpacity="0.24" />
        </filter>
      </defs>
      <g filter={`url(#${uid}-sh)`}>
        <rect x="16" y="14" width="88" height="110" rx="20" fill={`url(#${uid}-doc)`} />
        <rect x="18" y="16" width="84" height="44" rx="18" fill="#FFFFFF" fillOpacity="0.6" />
        <rect x="30" y="34" width="44" height="18" rx="6" fill={`url(#${uid}-bar)`} />
        <text x="52" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="sans-serif">
          PDF
        </text>
        <rect x="30" y="66" width="60" height="8" rx="4" fill="#CFC8FF" />
        <rect x="30" y="82" width="48" height="8" rx="4" fill="#DED9FF" />
        <rect x="30" y="98" width="34" height="8" rx="4" fill="#E8E4FF" />
      </g>
    </svg>
  );
}

export function HeroImageObject({ className = 'w-28 h-24' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 140 120" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-frame`} x1="12" y1="10" x2="128" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EA2FF" />
          <stop offset="100%" stopColor="#436BF2" />
        </linearGradient>
        <filter id={`${uid}-sh`} x="-10%" y="-8%" width="124%" height="126%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#2348B8" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter={`url(#${uid}-sh)`}>
        <rect x="14" y="14" width="112" height="90" rx="22" fill={`url(#${uid}-frame)`} />
        <rect x="24" y="24" width="92" height="70" rx="14" fill="#EAF2FF" />
        <circle cx="48" cy="46" r="10" fill="#FCD34D" />
        <path d="M24 82l24-25 18 19 14-14 36 32H38c-7.7 0-14-5.4-14-12z" fill="#477BFF" />
      </g>
    </svg>
  );
}

export function HeroCalcObject({ className = 'w-24 h-28' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 116 136" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-body`} x1="14" y1="10" x2="102" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8F6FFF" />
          <stop offset="100%" stopColor="#5D3CE0" />
        </linearGradient>
        <filter id={`${uid}-sh`} x="-10%" y="-6%" width="124%" height="124%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#3A1FA8" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter={`url(#${uid}-sh)`}>
        <rect x="14" y="14" width="88" height="106" rx="22" fill={`url(#${uid}-body)`} />
        <rect x="26" y="28" width="64" height="24" rx="8" fill="#F5F3FF" />
        <circle cx="38" cy="70" r="8" fill="#DDD6FE" />
        <circle cx="58" cy="70" r="8" fill="#DDD6FE" />
        <circle cx="78" cy="70" r="8" fill="#FDE047" />
        <circle cx="38" cy="94" r="8" fill="#DDD6FE" />
        <rect x="50" y="86" width="36" height="16" rx="8" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

export function HeroCalendarObject({ className = 'w-24 h-24' }: IconProps) {
  const uid = useId();
  return (
    <svg viewBox="0 0 124 120" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-top`} x1="16" y1="22" x2="108" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF7A8A" />
          <stop offset="100%" stopColor="#E14863" />
        </linearGradient>
        <filter id={`${uid}-sh`} x="-10%" y="-8%" width="124%" height="126%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#4E35B3" floodOpacity="0.24" />
        </filter>
      </defs>
      <g filter={`url(#${uid}-sh)`}>
        <rect x="16" y="24" width="92" height="82" rx="20" fill="#FFFFFF" />
        <path d="M16 44c0-11 9-20 20-20h52c11 0 20 9 20 20v8H16v-8z" fill={`url(#${uid}-top)`} />
        <rect x="36" y="14" width="12" height="22" rx="6" fill="#E9E5FF" />
        <rect x="76" y="14" width="12" height="22" rx="6" fill="#E9E5FF" />
        <text x="62" y="84" textAnchor="middle" fill="#5D3CE0" fontSize="22" fontWeight="800" fontFamily="sans-serif">
          BS
        </text>
      </g>
    </svg>
  );
}
