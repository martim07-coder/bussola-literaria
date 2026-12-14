import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import { isQuestionAnswered, QUESTIONS } from '../shared/questions';
import type { AnswerMap, AnswerValue, LiteraryRecommendation } from '../shared/types';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { LoadingView } from './components/LoadingView';
import { QuestionnaireView } from './components/QuestionnaireView';
import { ResultView } from './components/ResultView';
import { ApiRequestError, submitQuestionnaire } from './services/api';

type AppView = 'landing' | 'quiz' | 'loading' | 'result' | 'error';

const STORAGE_KEY = 'bussola-literaria-session-v1';

interface StoredSession {
  answers: AnswerMap;
  currentIndex: number;
}

function loadSession(): StoredSession {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { answers: {}, currentIndex: 0 };
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      currentIndex:
        typeof parsed.currentIndex === 'number' &&
        parsed.currentIndex >= 0 &&
        parsed.currentIndex < QUESTIONS.length
          ? parsed.currentIndex
          : 0,
    };
  } catch {
    return { answers: {}, currentIndex: 0 };
  }
}

export function App() {
  const initialSession = loadSession();
  const [view, setView] = useState<AppView>('landing');
  const [answers, setAnswers] = useState<AnswerMap>(initialSession.answers);
  const [currentIndex, setCurrentIndex] = useState<number>(initialSession.currentIndex);
  const [recommendation, setRecommendation] = useState<LiteraryRecommendation | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ answers, currentIndex }),
      );
    } catch {
      // Ignore storage quota or private mode issues gracefully
    }
  }, [answers, currentIndex]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view, currentIndex]);

  const savedCount = QUESTIONS.filter((q) => isQuestionAnswered(q, answers)).length;

  const handleUpdateAnswer = (questionId: string, value: AnswerValue) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (
        (typeof value === 'string' && value === '') ||
        (Array.isArray(value) && value.length === 0)
      ) {
        delete next[questionId];
      } else {
        next[questionId] = value;
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setAnswers({});
    setCurrentIndex(0);
    setRecommendation(null);
    setErrorMessage('');
  };

  const handleRestartFresh = () => {
    handleClearAll();
    setView('quiz');
  };

  const handleSubmit = async () => {
    setView('loading');
    setErrorMessage('');

    try {
      const result = await submitQuestionnaire(answers);
      setRecommendation(result);
      setView('result');
    } catch (error) {
      if (error instanceof ApiRequestError && error.missingQuestionIds?.length) {
        const missingIdx = QUESTIONS.findIndex((q) =>
          error.missingQuestionIds?.includes(q.id),
        );
        if (missingIdx !== -1) {
          setCurrentIndex(missingIdx);
          setView('quiz');
          return;
        }
      }
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Ocorreu um erro inesperado ao analisar as tuas respostas.',
      );
      setView('error');
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        showBackHome={view !== 'landing'}
        onBackHome={() => setView('landing')}
      />

      <main className="flex-1 w-full">
        {view === 'landing' && (
          <LandingView
            hasSavedProgress={savedCount > 0}
            savedCount={savedCount}
            onStart={() => setView('quiz')}
            onRestartFresh={handleRestartFresh}
          />
        )}

        {view === 'quiz' && (
          <QuestionnaireView
            answers={answers}
            currentIndex={currentIndex}
            onChangeIndex={setCurrentIndex}
            onUpdateAnswer={handleUpdateAnswer}
            onClearAll={handleClearAll}
            onSubmit={handleSubmit}
          />
        )}

        {view === 'loading' && <LoadingView />}

        {view === 'result' && recommendation && (
          <ResultView
            recommendation={recommendation}
            onRetryAi={handleSubmit}
            onReviewAnswers={() => {
              setCurrentIndex(0);
              setView('quiz');
            }}
            onRestart={() => {
              handleClearAll();
              setView('landing');
            }}
          />
        )}

        {view === 'error' && (
          <section className="animate-editorial-enter max-w-xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
            <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-6 sm:p-10 text-center space-y-5 shadow-[0_14px_36px_-22px_rgba(35,31,28,0.2)]">
              <div className="w-14 h-14 rounded-2xl bg-[var(--terracotta-soft)] text-[var(--terracotta-dark)] flex items-center justify-center mx-auto">
                <AlertTriangle className="w-7 h-7" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[var(--ink)]">
                  Não foi possível concluir a análise
                </h1>
                <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
                  {errorMessage}
                </p>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
                  Não perdeste as tuas respostas — podes tentar submeter novamente ou voltar ao
                  questionário.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setView('quiz')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-paper)] hover:bg-[var(--bg-paper-deep)] text-[var(--ink)] font-medium text-sm sm:text-base cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Voltar às respostas</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--terracotta)] hover:bg-[var(--terracotta-dark)] text-white font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Tentar novamente</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
