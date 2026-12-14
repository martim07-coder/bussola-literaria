import { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Trash2 } from 'lucide-react';
import { isQuestionAnswered, QUESTIONS } from '../../shared/questions';
import type { AnswerMap, AnswerValue } from '../../shared/types';
import { QuestionCard } from './QuestionCard';

interface QuestionnaireViewProps {
  answers: AnswerMap;
  currentIndex: number;
  onChangeIndex: (index: number) => void;
  onUpdateAnswer: (questionId: string, value: AnswerValue) => void;
  onClearAll: () => void;
  onSubmit: () => void;
}

export function QuestionnaireView({
  answers,
  currentIndex,
  onChangeIndex,
  onUpdateAnswer,
  onClearAll,
  onSubmit,
}: QuestionnaireViewProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const currentQuestion = QUESTIONS[currentIndex];
  const totalQuestions = QUESTIONS.length;
  const answeredCount = QUESTIONS.filter((q) => isQuestionAnswered(q, answers)).length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;

  const handleAnswerChange = (value: AnswerValue) => {
    setValidationError(null);
    onUpdateAnswer(currentQuestion.id, value);
  };

  const handlePrev = () => {
    setValidationError(null);
    if (!isFirst) {
      onChangeIndex(currentIndex - 1);
    }
  };

  const handleNextOrSubmit = () => {
    if (currentQuestion.required && !isQuestionAnswered(currentQuestion, answers)) {
      setValidationError(
        currentQuestion.type === 'multiple'
          ? 'Por favor, seleciona pelo menos uma opção antes de avançar.'
          : 'Esta pergunta é obrigatória. Responde antes de continuar.',
      );
      return;
    }

    setValidationError(null);

    if (!isLast) {
      onChangeIndex(currentIndex + 1);
      return;
    }

    // Final submit guard across all 12 required questions
    const firstMissingIndex = QUESTIONS.findIndex(
      (q) => q.required && !isQuestionAnswered(q, answers),
    );
    if (firstMissingIndex !== -1) {
      onChangeIndex(firstMissingIndex);
      setValidationError(
        `A pergunta ${QUESTIONS[firstMissingIndex].number} é obrigatória e ainda está por responder.`,
      );
      return;
    }

    onSubmit();
  };

  const handleJumpTo = (index: number) => {
    setValidationError(null);
    onChangeIndex(index);
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Progress Overview */}
      <div className="mb-5 sm:mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-[var(--ink-muted)]">
          <span>
            Progresso: <strong className="text-[var(--ink)]">{answeredCount}</strong> de{' '}
            {totalQuestions} respondidas
          </span>
          <span className="tabular-nums text-[var(--ink)] font-semibold">
            {progressPercent}%
          </span>
        </div>

        <div
          className="w-full h-2.5 rounded-full bg-[var(--bg-paper-deep)] overflow-hidden border border-[var(--border-warm)]"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progresso do questionário"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--terracotta)] to-[var(--forest)] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Interactive step navigation pills */}
        <div
          className="flex flex-wrap items-center gap-1.5 pt-1"
          aria-label="Navegação direta por pergunta"
        >
          {QUESTIONS.map((q, idx) => {
            const answered = isQuestionAnswered(q, answers);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleJumpTo(idx)}
                aria-label={`Ir para pergunta ${q.number}${answered ? ' (respondida)' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`h-7 min-w-[28px] px-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                  isCurrent
                    ? 'bg-[var(--terracotta)] text-white border-[var(--terracotta)] shadow-xs scale-105'
                    : answered
                      ? 'bg-[var(--forest-soft)] text-[var(--forest)] border-[var(--forest)]/30 hover:border-[var(--forest)]'
                      : 'bg-[var(--bg-card)] text-[var(--ink-muted)] border-[var(--border-warm)] hover:border-[var(--border-strong)]'
                }`}
              >
                {q.number}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Card */}
      <QuestionCard
        question={currentQuestion}
        totalQuestions={totalQuestions}
        value={answers[currentQuestion.id]}
        validationError={validationError}
        onChange={handleAnswerChange}
      />

      {/* Action Controls */}
      <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={isFirst}
          className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border font-medium text-sm sm:text-base transition-colors ${
            isFirst
              ? 'border-[var(--border-warm)]/60 text-[var(--ink-muted)]/45 bg-transparent cursor-not-allowed'
              : 'border-[var(--border-strong)] bg-[var(--bg-card)] hover:bg-[var(--bg-paper-deep)] text-[var(--ink)] cursor-pointer'
          }`}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={handleNextOrSubmit}
          className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-semibold text-base shadow-sm transition-all cursor-pointer active:scale-[0.99] ${
            isLast
              ? 'bg-[var(--forest)] hover:bg-[#22493d] text-white'
              : 'bg-[var(--terracotta)] hover:bg-[var(--terracotta-dark)] text-white'
          }`}
        >
          {isLast ? (
            <>
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>Descobrir o meu género literário</span>
            </>
          ) : (
            <>
              <span>Seguinte</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {/* Discreet Clear Form Control (replaces Google Forms "Limpar formulário" safely) */}
      <div className="mt-6 pt-4 border-t border-[var(--border-warm)]/70 flex items-center justify-between gap-3 text-xs sm:text-sm text-[var(--ink-muted)]">
        <span>As tuas respostas ficam guardadas apenas nesta sessão enquanto preenches.</span>

        {!confirmingClear ? (
          <button
            type="button"
            onClick={() => setConfirmingClear(true)}
            className="inline-flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--terracotta-dark)] font-medium py-1 px-2 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpar formulário</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[var(--ink)] font-medium">Limpar tudo?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmingClear(false);
                setValidationError(null);
                onClearAll();
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--terracotta)] text-white font-semibold hover:bg-[var(--terracotta-dark)] cursor-pointer"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setConfirmingClear(false)}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--ink)] hover:bg-[var(--bg-paper-deep)] cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
