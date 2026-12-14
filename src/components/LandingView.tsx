import { ArrowRight, BookOpen, Clock, Compass, LockKeyhole, Sparkles } from 'lucide-react';
import { HeroBookIllustration } from './Illustrations';

interface LandingViewProps {
  hasSavedProgress: boolean;
  savedCount: number;
  onStart: () => void;
  onRestartFresh: () => void;
}

export function LandingView({
  hasSavedProgress,
  savedCount,
  onStart,
  onRestartFresh,
}: LandingViewProps) {
  return (
    <section className="animate-editorial-enter max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-6 sm:p-10 lg:p-12 shadow-[0_14px_40px_-22px_rgba(35,31,28,0.22)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--ochre-soft)] border border-[var(--ochre)]/30 text-[var(--ink)] text-xs sm:text-sm font-medium">
              <Sparkles className="w-4 h-4 text-[var(--ochre)]" aria-hidden="true" />
              <span>Atividade de Animação Socioeducativa</span>
            </div>

            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--ink)] leading-[1.12]">
              Descobre o género literário que melhor combina contigo.
            </h1>

            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-2xl">
              Não precisas de ser já um leitor assíduo para encontrares histórias que te despertem
              curiosidade. Responde com sinceridade a este breve questionário sobre o que gostas de
              ver, conversar e explorar — e recebe imediatamente uma recomendação literária pensada
              para ti.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[var(--ink)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-paper)] border border-[var(--border-warm)] font-medium">
                <BookOpen className="w-3.5 h-3.5 text-[var(--terracotta)]" aria-hidden="true" />
                15 perguntas (3 opcionais)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-paper)] border border-[var(--border-warm)] font-medium">
                <Clock className="w-3.5 h-3.5 text-[var(--forest)]" aria-hidden="true" />
                Cerca de 3 minutos
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-paper)] border border-[var(--border-warm)] font-medium">
                <LockKeyhole className="w-3.5 h-3.5 text-[var(--ochre)]" aria-hidden="true" />
                Sem registo · Anónimo
              </span>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-[var(--terracotta)] hover:bg-[var(--terracotta-dark)] text-white font-semibold text-base shadow-sm hover:shadow transition-all cursor-pointer active:scale-[0.99]"
              >
                <span>
                  {hasSavedProgress
                    ? `Continuar questionário (${savedCount}/15)`
                    : 'Começar questionário'}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              {hasSavedProgress && (
                <button
                  type="button"
                  onClick={onRestartFresh}
                  className="inline-flex items-center justify-center px-5 py-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] hover:bg-[var(--bg-paper-deep)] text-[var(--ink)] font-medium text-sm sm:text-base transition-colors cursor-pointer"
                >
                  Recomeçar do início
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <HeroBookIllustration />
          </div>
        </div>
      </div>

      {/* 3 concise editorial steps */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-[var(--bg-card)]/90 border border-[var(--border-warm)] rounded-2xl p-5 sm:p-6">
          <div className="w-9 h-9 rounded-xl bg-[var(--terracotta-soft)] text-[var(--terracotta)] flex items-center justify-center font-serif-editorial font-bold text-base mb-3">
            1
          </div>
          <h2 className="font-serif-editorial text-lg font-semibold text-[var(--ink)] mb-1.5">
            Responde ao teu ritmo
          </h2>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Avança e recua livremente entre as perguntas sem perderes nenhuma resposta.
          </p>
        </div>

        <div className="bg-[var(--bg-card)]/90 border border-[var(--border-warm)] rounded-2xl p-5 sm:p-6">
          <div className="w-9 h-9 rounded-xl bg-[var(--forest-soft)] text-[var(--forest)] flex items-center justify-center font-serif-editorial font-bold text-base mb-3">
            2
          </div>
          <h2 className="font-serif-editorial text-lg font-semibold text-[var(--ink)] mb-1.5">
            Leitura das tuas escolhas
          </h2>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Combinamos as tuas preferências, temas de conversa e curiosidades para traçar um perfil rigoroso.
          </p>
        </div>

        <div className="bg-[var(--bg-card)]/90 border border-[var(--border-warm)] rounded-2xl p-5 sm:p-6">
          <div className="w-9 h-9 rounded-xl bg-[var(--ochre-soft)] text-[var(--ochre)] flex items-center justify-center mb-3">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-serif-editorial text-lg font-semibold text-[var(--ink)] mb-1.5">
            Recomendação imediata
          </h2>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Recebes o teu género literário principal, uma explicação personalizada e pistas práticas de leitura.
          </p>
        </div>
      </div>
    </section>
  );
}
