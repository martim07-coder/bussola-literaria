import { useState } from 'react';
import {
  BookMarked,
  Check,
  Compass,
  Copy,
  Info,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { LiteraryRecommendation } from '../../shared/types';
import { GenreEmblem } from './Illustrations';

interface ResultViewProps {
  recommendation: LiteraryRecommendation;
  onRetryAi: () => void;
  onReviewAnswers: () => void;
  onRestart: () => void;
}

function buildCopyText(rec: LiteraryRecommendation): string {
  const lines: string[] = [
    'BÚSSOLA LITERÁRIA — O Teu Perfil Literário',
    '===========================================',
    `Género literário principal: ${rec.generoPrincipal}`,
    rec.subtituloPerfil,
    '',
    'Explicação personalizada:',
    rec.explicacaoPersonalizada,
    '',
    'Características identificadas:',
    ...rec.caracteristicas.map((c) => `- ${c.titulo}: ${c.descricao} (${c.baseNasRespostas})`),
  ];

  if (rec.generosSecundarios.length > 0) {
    lines.push(
      '',
      'Géneros secundários compatíveis:',
      ...rec.generosSecundarios.map((g) => `- ${g.nome} (${g.compatibilidade}%): ${g.motivo}`),
    );
  }

  lines.push('', 'Convite à leitura:', rec.sugestaoLeituraPratica);
  return lines.join('\n');
}

export function ResultView({
  recommendation,
  onRetryAi,
  onReviewAnswers,
  onRestart,
}: ResultViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildCopyText(recommendation));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="animate-editorial-enter max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Transparent notice only when fallback mode was used */}
      {recommendation.source === 'local-fallback' && recommendation.fallbackNotice && (
        <div className="no-print bg-[var(--ochre-soft)] border border-[var(--ochre)]/45 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 text-sm text-[var(--ink)]">
            <Info className="w-5 h-5 text-[var(--ochre)] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{recommendation.fallbackNotice}</p>
          </div>
          <button
            type="button"
            onClick={onRetryAi}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[var(--border-strong)] hover:bg-[var(--bg-paper)] text-xs sm:text-sm font-semibold text-[var(--ink)] shrink-0 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tentar novamente com IA</span>
          </button>
        </div>
      )}

      {/* Main Genre Hero Card */}
      <article className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-6 sm:p-10 shadow-[0_16px_42px_-24px_rgba(35,31,28,0.24)] print-break-avoid">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 pb-7 border-b border-[var(--border-warm)]">
          <GenreEmblem genreId={recommendation.generoPrincipalId} />

          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--forest-soft)] text-[var(--forest)] text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>O teu género literário principal</span>
            </div>

            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[var(--ink)] leading-tight">
              {recommendation.generoPrincipal}
            </h1>

            <p className="font-serif-editorial italic text-lg text-[var(--terracotta-dark)]">
              {recommendation.subtituloPerfil}
            </p>
          </div>
        </div>

        <div className="pt-6 space-y-5">
          <p className="text-base sm:text-lg font-medium text-[var(--ink)] bg-[var(--bg-paper)] border border-[var(--border-warm)] rounded-2xl px-5 py-4">
            {recommendation.resumoCurto}
          </p>

          <div className="space-y-2.5">
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[var(--ink)]">
              Porque este género combina contigo
            </h2>
            <p className="text-base sm:text-[1.0625rem] text-[var(--ink-muted)] leading-[1.72]">
              {recommendation.explicacaoPersonalizada}
            </p>
          </div>
        </div>
      </article>

      {/* Characteristics */}
      <section className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-6 sm:p-8 print-break-avoid">
        <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[var(--ink)] mb-5">
          Características do teu perfil de leitura
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendation.caracteristicas.map((item, idx) => (
            <div
              key={`${item.titulo}-${idx}`}
              className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-paper)]/65 p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <h3 className="font-serif-editorial text-lg font-semibold text-[var(--ink)]">
                  {item.titulo}
                </h3>
                <p className="text-sm sm:text-[0.95rem] text-[var(--ink-muted)] leading-relaxed">
                  {item.descricao}
                </p>
              </div>
              <div className="pt-1">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white border border-[var(--border-warm)] text-[var(--ink-muted)]">
                  Base: {item.baseNasRespostas}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Secondary Genres & Affinity Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-6 sm:p-8 print-break-avoid">
          <div className="flex items-center gap-2 mb-5">
            <Compass className="w-5 h-5 text-[var(--terracotta)]" aria-hidden="true" />
            <h2 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
              Mapa de afinidades literárias
            </h2>
          </div>

          <div className="space-y-4">
            {recommendation.afinidades.map((item, idx) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span
                    className={
                      idx === 0
                        ? 'font-semibold text-[var(--ink)]'
                        : 'font-medium text-[var(--ink-muted)]'
                    }
                  >
                    {item.genero}
                  </span>
                  <span className="tabular-nums font-semibold text-[var(--ink)]">
                    {item.pontuacao}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[var(--bg-paper-deep)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0
                        ? 'bg-[var(--terracotta)]'
                        : idx === 1
                          ? 'bg-[var(--forest)]'
                          : 'bg-[var(--ochre)]'
                    }`}
                    style={{ width: `${item.pontuacao}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-6 sm:p-8 print-break-avoid">
          <div className="flex items-center gap-2 mb-5">
            <BookMarked className="w-5 h-5 text-[var(--forest)]" aria-hidden="true" />
            <h2 className="font-serif-editorial text-xl font-semibold text-[var(--ink)]">
              Géneros secundários compatíveis
            </h2>
          </div>

          {recommendation.generosSecundarios.length > 0 ? (
            <div className="space-y-3.5">
              {recommendation.generosSecundarios.map((sec, idx) => (
                <div
                  key={`${sec.nome}-${idx}`}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-paper)]/65 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-editorial text-base sm:text-lg font-semibold text-[var(--ink)]">
                      {sec.nome}
                    </h3>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--forest-soft)] text-[var(--forest)] tabular-nums shrink-0">
                      {sec.compatibilidade}% afinidade
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{sec.motivo}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              O teu perfil apresentou uma afinidade muito concentrada no género principal, pelo que
              este é claramente o ponto de partida mais indicado para ti.
            </p>
          )}
        </section>
      </div>

      {/* Practical Invitation */}
      <section className="bg-[var(--forest)] text-white rounded-3xl p-6 sm:p-8 shadow-sm print-break-avoid">
        <p className="text-xs uppercase tracking-[0.16em] font-semibold text-white/80 mb-2">
          Um convite à leitura
        </p>
        <p className="text-base sm:text-lg leading-relaxed text-white/95">
          {recommendation.sugestaoLeituraPratica}
        </p>
      </section>

      {/* Bottom Action Bar */}
      <div className="no-print pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] hover:bg-[var(--bg-paper-deep)] text-[var(--ink)] font-semibold text-sm sm:text-base transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[var(--forest)]" aria-hidden="true" />
                <span>Resultado copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copiar resultado</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] hover:bg-[var(--bg-paper-deep)] text-[var(--ink)] font-semibold text-sm sm:text-base transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Imprimir / Guardar PDF</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onReviewAnswers}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-paper)] hover:bg-[var(--bg-paper-deep)] text-[var(--ink)] font-medium text-sm sm:text-base transition-colors cursor-pointer"
          >
            <span>Rever respostas</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--terracotta)] hover:bg-[var(--terracotta-dark)] text-white font-semibold text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Responder novamente</span>
          </button>
        </div>
      </div>
    </section>
  );
}
