import { useEffect, useState } from 'react';
import { LoadingBookIllustration } from './Illustrations';

const MESSAGES = [
  'A ler as tuas respostas com atenção...',
  'A ligar as tuas preferências, temas e curiosidades...',
  'A preparar a tua recomendação literária...',
];

export function LoadingView() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      className="animate-editorial-enter max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-20"
      aria-live="polite"
    >
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-8 sm:p-12 text-center shadow-[0_14px_40px_-22px_rgba(35,31,28,0.2)] space-y-6">
        <LoadingBookIllustration />

        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[var(--terracotta)]">
            A descobrir o teu perfil
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
            {MESSAGES[messageIndex]}
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-md mx-auto">
            Demora apenas um instante. Estamos a reunir o género que melhor combina com o que
            partilhaste.
          </p>
        </div>

        <div className="flex justify-center gap-2 pt-1" aria-hidden="true">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
                dot === messageIndex ? 'bg-[var(--terracotta)]' : 'bg-[var(--border-strong)]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
