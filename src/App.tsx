import { useEffect, useState } from 'react';
import { isQuestionAnswered, QUESTIONS } from '../shared/questions';
import { buildLocalRecommendation } from '../shared/localRecommendation';
import { scoreResponses } from '../shared/scoring';
import type { AnswerMap, AnswerValue, LiteraryRecommendation } from '../shared/types';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { LoadingView } from './components/LoadingView';
import { QuestionnaireView } from './components/QuestionnaireView';
import { ResultView } from './components/ResultView';
import { ApiRequestError, submitQuestionnaire } from './services/api';

type AppView = 'landing' | 'quiz' | 'loading' | 'result';

const STORAGE_KEY = 'bussola-literaria-session-v1';
const MIN_LOADING_DURATION_MS = 650;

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

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function App() {
  const initialSession = loadSession();
  const [view, setView] = useState<AppView>('landing');
  const [answers, setAnswers] = useState<AnswerMap>(initialSession.answers);
  const [currentIndex, setCurrentIndex] = useState<number>(initialSession.currentIndex);
  const [recommendation, setRecommendation] = useState<LiteraryRecommendation | null>(null);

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
  };

  const handleRestartFresh = () => {
    handleClearAll();
    setView('quiz');
  };

  const handleSubmit = async () => {
    if (view === 'loading') return;

    setView('loading');
    const startedAt = Date.now();

    try {
      const result = await submitQuestionnaire(answers);
      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_LOADING_DURATION_MS) {
        await waitMs(MIN_LOADING_DURATION_MS - elapsed);
      }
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

      // Silent client-side safety net: even if Wi-Fi drops or server times out,
      // participants always receive a coherent, personalized literary profile.
      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_LOADING_DURATION_MS) {
        await waitMs(MIN_LOADING_DURATION_MS - elapsed);
      }
      const localResult = buildLocalRecommendation(answers, scoreResponses(answers));
      setRecommendation(localResult);
      setView('result');
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        showBackHome={view !== 'landing' && view !== 'loading'}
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
      </main>

      <Footer />
    </div>
  );
}

export default App;
