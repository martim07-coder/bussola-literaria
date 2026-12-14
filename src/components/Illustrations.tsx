import type { GenreId } from '../../shared/types';

export function BrandBookmarkIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="40" height="40" rx="12" fill="#F2EADC" stroke="#E4D9C5" strokeWidth="1.5" />
      <path
        d="M12 15.5C12 13.567 13.567 12 15.5 12H24V34H15.5C13.567 34 12 35.119 12 36.5V15.5Z"
        fill="#B84A32"
        fillOpacity="0.16"
      />
      <path
        d="M24 12H32.5C34.433 12 36 13.567 36 15.5V36.5C36 35.119 34.433 34 32.5 34H24V12Z"
        fill="#2B5B4C"
        fillOpacity="0.15"
      />
      <path
        d="M12 15.5C12 13.567 13.567 12 15.5 12H24V34H15.5C13.567 34 12 35.119 12 36.5V15.5ZM36 15.5C36 13.567 34.433 12 32.5 12H24V34H32.5C34.433 34 36 35.119 36 36.5V15.5Z"
        stroke="#231F1C"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="23" r="3.4" fill="#C98E2E" stroke="#231F1C" strokeWidth="1.75" />
    </svg>
  );
}

export function HeroBookIllustration() {
  return (
    <svg
      viewBox="0 0 420 340"
      fill="none"
      role="img"
      aria-label="Ilustração literária com um livro aberto, uma bússola e elementos botânicos"
      className="w-full h-auto max-w-[390px] mx-auto select-none"
    >
      {/* Warm background halo */}
      <circle cx="212" cy="168" r="134" fill="#F2EADC" />
      <circle cx="212" cy="168" r="106" stroke="#E4D9C5" strokeWidth="1.5" strokeDasharray="5 6" />

      {/* Decorative botanical branches */}
      <path
        d="M72 225C62 186 73 142 103 114"
        stroke="#2B5B4C"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M70 192C52 184 44 169 48 156C63 160 72 174 70 192Z" fill="#2B5B4C" fillOpacity="0.22" stroke="#2B5B4C" strokeWidth="1.6" />
      <path d="M77 156C61 144 58 127 66 116C79 124 84 140 77 156Z" fill="#2B5B4C" fillOpacity="0.28" stroke="#2B5B4C" strokeWidth="1.6" />
      <path d="M92 126C86 109 91 93 102 86C110 98 107 114 92 126Z" fill="#C98E2E" fillOpacity="0.25" stroke="#C98E2E" strokeWidth="1.6" />

      <path
        d="M348 228C358 188 349 144 319 116"
        stroke="#2B5B4C"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M351 190C368 182 376 167 372 154C357 158 348 172 351 190Z" fill="#2B5B4C" fillOpacity="0.2" stroke="#2B5B4C" strokeWidth="1.6" />
      <path d="M342 152C358 140 361 124 353 113C340 121 335 137 342 152Z" fill="#B84A32" fillOpacity="0.2" stroke="#B84A32" strokeWidth="1.6" />

      {/* Sparkles / Stars */}
      <path d="M132 70L135 79L144 82L135 85L132 94L129 85L120 82L129 79L132 70Z" fill="#C98E2E" />
      <path d="M298 62L300.5 69L307.5 71.5L300.5 74L298 81L295.5 74L288.5 71.5L295.5 69L298 62Z" fill="#B84A32" fillOpacity="0.8" />
      <circle cx="212" cy="52" r="4" fill="#2B5B4C" fillOpacity="0.45" />

      {/* Soft ground shadow */}
      <ellipse cx="212" cy="288" rx="134" ry="14" fill="#E4D9C5" fillOpacity="0.8" />

      {/* Open book cover */}
      <path
        d="M78 142C78 133.163 85.1634 126 94 126H198C205.732 126 212 132.268 212 140V272C205 265 194 261 182 261H94C85.1634 261 78 253.837 78 245V142Z"
        fill="#B84A32"
        stroke="#231F1C"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M346 142C346 133.163 338.837 126 330 126H226C218.268 126 212 132.268 212 140V272C219 265 230 261 242 261H330C338.837 261 346 253.837 346 245V142Z"
        fill="#2B5B4C"
        stroke="#231F1C"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Book pages */}
      <path
        d="M90 132C90 124.268 96.268 118 104 118H196C204.837 118 212 125.163 212 134V262C204.5 255 194 251 182 251H104C96.268 251 90 244.732 90 237V132Z"
        fill="#FFFDF8"
        stroke="#231F1C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M334 132C334 124.268 327.732 118 320 118H228C219.163 118 212 125.163 212 134V262C219.5 255 230 251 242 251H320C327.732 251 334 244.732 334 237V132Z"
        fill="#FAF6EE"
        stroke="#231F1C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Page lines left */}
      <line x1="112" y1="146" x2="188" y2="146" stroke="#C8B89F" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="112" y1="162" x2="192" y2="162" stroke="#E4D9C5" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="112" y1="176" x2="186" y2="176" stroke="#E4D9C5" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="112" y1="190" x2="178" y2="190" stroke="#E4D9C5" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="112" y1="212" x2="188" y2="212" stroke="#E4D9C5" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="112" y1="226" x2="172" y2="226" stroke="#E4D9C5" strokeWidth="2.2" strokeLinecap="round" />

      {/* Bookmark ribbon */}
      <path
        d="M168 118V176L159 169L150 176V118H168Z"
        fill="#C98E2E"
        stroke="#231F1C"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Right page compass motif */}
      <g className="animate-float-slow">
        <circle cx="272" cy="184" r="38" fill="#FFFDF8" stroke="#231F1C" strokeWidth="2.2" />
        <circle cx="272" cy="184" r="29" stroke="#C98E2E" strokeWidth="1.5" strokeDasharray="3 4" />
        <path d="M272 152L279 177L304 184L279 191L272 216L265 191L240 184L265 177L272 152Z" fill="#B84A32" fillOpacity="0.18" stroke="#231F1C" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M272 157L277 180L272 184L267 180L272 157Z" fill="#B84A32" />
        <path d="M272 211L277 188L272 184L267 188L272 211Z" fill="#2B5B4C" />
        <circle cx="272" cy="184" r="4.5" fill="#C98E2E" stroke="#231F1C" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export function LoadingBookIllustration() {
  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      aria-hidden="true"
      className="w-36 h-auto mx-auto"
    >
      <ellipse cx="90" cy="112" rx="64" ry="8" fill="#E4D9C5" />
      {/* Left cover & page */}
      <path
        d="M24 38C24 33 28 29 33 29H86C88.5 29 90 31 90 34V100C85 96 79 94 72 94H33C28 94 24 90 24 85V38Z"
        fill="#FFFDF8"
        stroke="#231F1C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Right cover & page */}
      <path
        d="M156 38C156 33 152 29 147 29H94C91.5 29 90 31 90 34V100C95 96 101 94 108 94H147C152 94 156 90 156 85V38Z"
        fill="#FAF6EE"
        stroke="#231F1C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Animated turning page */}
      <g className="animate-page-turn">
        <path
          d="M90 34C90 31 93 29 97 29H142C146 29 149 32 149 36V86C149 89 146 92 142 92H106C98 92 93 94 90 98V34Z"
          fill="#FFFDF8"
          stroke="#B84A32"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="104" y1="48" x2="136" y2="48" stroke="#C8B89F" strokeWidth="2" strokeLinecap="round" />
        <line x1="104" y1="60" x2="132" y2="60" stroke="#E4D9C5" strokeWidth="2" strokeLinecap="round" />
        <line x1="104" y1="72" x2="128" y2="72" stroke="#E4D9C5" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="90" cy="20" r="4" fill="#C98E2E" />
    </svg>
  );
}

export function GenreEmblem({ genreId }: { genreId: GenreId }) {
  const bgColors: Record<GenreId, string> = {
    'acao-aventura': '#FBF3E2',
    romance: '#F9EBE6',
    fantasia: '#EFEAF8',
    'thriller-misterio': '#EAECEF',
    'divulgacao-cientifica': '#E6F0EC',
    'ficcao-cientifica': '#E5EFF5',
    'ficcao-social': '#F5EDE4',
    'nao-ficcao-ensaio': '#F2EADC',
  };

  return (
    <div
      className="w-20 h-20 rounded-2xl border border-[var(--border-warm)] flex items-center justify-center shrink-0 shadow-xs"
      style={{ backgroundColor: bgColors[genreId] }}
    >
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="w-12 h-12">
        {genreId === 'acao-aventura' && (
          <>
            <circle cx="32" cy="32" r="21" stroke="#231F1C" strokeWidth="2.2" />
            <path d="M32 15L37 28L49 32L37 36L32 49L27 36L15 32L27 28L32 15Z" fill="#C98E2E" fillOpacity="0.35" stroke="#231F1C" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="32" cy="32" r="3.5" fill="#B84A32" />
          </>
        )}
        {genreId === 'romance' && (
          <>
            <path d="M16 20C16 17 18.5 15 21.5 15H32V47H21.5C18.5 47 16 49 16 51V20Z" fill="#FFFDF8" stroke="#231F1C" strokeWidth="2.1" />
            <path d="M48 20C48 17 45.5 15 42.5 15H32V47H42.5C45.5 47 48 49 48 51V20Z" fill="#FFFDF8" stroke="#231F1C" strokeWidth="2.1" />
            <path d="M32 39C32 39 22 32.5 22 26.5C22 23.5 24.4 21.5 27 21.5C29.2 21.5 31 22.8 32 24.8C33 22.8 34.8 21.5 37 21.5C39.6 21.5 42 23.5 42 26.5C42 32.5 32 39 32 39Z" fill="#B84A32" stroke="#231F1C" strokeWidth="1.8" strokeLinejoin="round" />
          </>
        )}
        {genreId === 'fantasia' && (
          <>
            <path d="M32 12L36.5 24.5L49 29L36.5 33.5L32 46L27.5 33.5L15 29L27.5 24.5L32 12Z" fill="#C98E2E" fillOpacity="0.35" stroke="#231F1C" strokeWidth="2.1" strokeLinejoin="round" />
            <circle cx="46" cy="18" r="3" fill="#B84A32" />
            <circle cx="19" cy="44" r="2.5" fill="#2B5B4C" />
            <path d="M18 52H46" stroke="#231F1C" strokeWidth="2.1" strokeLinecap="round" />
          </>
        )}
        {genreId === 'thriller-misterio' && (
          <>
            <circle cx="28" cy="28" r="13" fill="#FFFDF8" stroke="#231F1C" strokeWidth="2.2" />
            <path d="M37.5 37.5L49 49" stroke="#231F1C" strokeWidth="3" strokeLinecap="round" />
            <path d="M28 22V29M28 33.5V34" stroke="#B84A32" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {genreId === 'divulgacao-cientifica' && (
          <>
            <circle cx="32" cy="32" r="5" fill="#2B5B4C" />
            <ellipse cx="32" cy="32" rx="20" ry="8.5" transform="rotate(35 32 32)" stroke="#231F1C" strokeWidth="2" />
            <ellipse cx="32" cy="32" rx="20" ry="8.5" transform="rotate(-35 32 32)" stroke="#2B5B4C" strokeWidth="2" />
            <circle cx="47" cy="21" r="2.8" fill="#C98E2E" />
          </>
        )}
        {genreId === 'ficcao-cientifica' && (
          <>
            <circle cx="32" cy="32" r="12" fill="#2B5B4C" fillOpacity="0.2" stroke="#231F1C" strokeWidth="2.1" />
            <ellipse cx="32" cy="32" rx="23" ry="7" transform="rotate(-18 32 32)" stroke="#B84A32" strokeWidth="2" />
            <circle cx="48" cy="16" r="2.5" fill="#C98E2E" />
            <circle cx="15" cy="46" r="2" fill="#231F1C" />
          </>
        )}
        {genreId === 'ficcao-social' && (
          <>
            <path d="M16 42C16 33.5 23 28 32 28C41 28 48 33.5 48 42" stroke="#231F1C" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="24" cy="22" r="5" fill="#B84A32" fillOpacity="0.25" stroke="#231F1C" strokeWidth="2" />
            <circle cx="40" cy="22" r="5" fill="#2B5B4C" fillOpacity="0.25" stroke="#231F1C" strokeWidth="2" />
            <path d="M18 48H46" stroke="#C98E2E" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {genreId === 'nao-ficcao-ensaio' && (
          <>
            <rect x="17" y="14" width="30" height="36" rx="4" fill="#FFFDF8" stroke="#231F1C" strokeWidth="2.1" />
            <line x1="23" y1="23" x2="41" y2="23" stroke="#B84A32" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="23" y1="30" x2="41" y2="30" stroke="#5C534A" strokeWidth="2" strokeLinecap="round" />
            <line x1="23" y1="37" x2="36" y2="37" stroke="#5C534A" strokeWidth="2" strokeLinecap="round" />
            <path d="M37 14V25L40 22.5L43 25V14" fill="#C98E2E" stroke="#231F1C" strokeWidth="1.6" />
          </>
        )}
      </svg>
    </div>
  );
}
