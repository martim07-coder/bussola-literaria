import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-[var(--border-warm)] bg-[var(--bg-card)]/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[var(--ink-muted)]">
        <p className="flex items-center gap-2 text-center sm:text-left">
          <ShieldCheck className="w-4 h-4 text-[var(--forest)] shrink-0" aria-hidden="true" />
          <span>
            Questionário anónimo · As respostas não são armazenadas permanentemente e servem apenas para gerar a tua recomendação literária.
          </span>
        </p>
        <p className="text-xs text-[var(--ink-muted)]/85 shrink-0">
          Projeto Académico · Animação Socioeducativa
        </p>
      </div>
    </footer>
  );
}
