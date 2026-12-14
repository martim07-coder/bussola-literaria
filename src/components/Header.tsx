import { RotateCcw } from 'lucide-react';
import { BrandBookmarkIcon } from './Illustrations';

interface HeaderProps {
  showBackHome: boolean;
  onBackHome: () => void;
}

export function Header({ showBackHome, onBackHome }: HeaderProps) {
  return (
    <header className="no-print w-full border-b border-[var(--border-warm)] bg-[var(--bg-card)]/85 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="flex items-center gap-3 text-left group cursor-pointer rounded-lg py-1 pr-2"
        >
          <BrandBookmarkIcon className="w-9 h-9 shrink-0 transition-transform duration-200 group-hover:scale-105" />
          <div className="min-w-0">
            <span className="font-serif-editorial text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink)] block leading-tight">
              Bússola Literária
            </span>
            <span className="text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] font-medium block">
              Animação Socioeducativa
            </span>
          </div>
        </button>

        {showBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] px-3 py-2 rounded-full border border-[var(--border-warm)] hover:border-[var(--border-strong)] bg-[var(--bg-paper)] transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Início</span>
          </button>
        )}
      </div>
    </header>
  );
}
