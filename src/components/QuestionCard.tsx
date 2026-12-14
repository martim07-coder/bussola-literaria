import { AlertCircle, Check } from 'lucide-react';
import type { AnswerValue, QuestionDefinition } from '../../shared/types';

interface QuestionCardProps {
  question: QuestionDefinition;
  totalQuestions: number;
  value: AnswerValue | undefined;
  validationError: string | null;
  onChange: (value: AnswerValue) => void;
}

export function QuestionCard({
  question,
  totalQuestions,
  value,
  validationError,
  onChange,
}: QuestionCardProps) {
  const stringVal = typeof value === 'string' ? value : '';
  const arrayVal = Array.isArray(value) ? value : [];

  const handleSingleClick = (option: string) => {
    if (!question.required && stringVal === option) {
      onChange('');
      return;
    }
    onChange(option);
  };

  const handleMultiToggle = (option: string) => {
    if (arrayVal.includes(option)) {
      onChange(arrayVal.filter((item) => item !== option));
    } else {
      onChange([...arrayVal, option]);
    }
  };

  return (
    <div
      key={question.id}
      className="animate-editorial-enter bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-3xl p-5 sm:p-8 lg:p-10 shadow-[0_14px_36px_-22px_rgba(35,31,28,0.2)]"
    >
      {/* Question metadata bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--bg-paper)] border border-[var(--border-warm)] text-xs font-semibold text-[var(--ink)] tracking-wide">
          Pergunta {question.number} de {totalQuestions}
        </span>

        {question.required ? (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--terracotta-soft)] text-[var(--terracotta-dark)] text-xs font-semibold">
            <span aria-hidden="true">*</span> Obrigatória
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--forest-soft)] text-[var(--forest)] text-xs font-semibold">
            Opcional
          </span>
        )}
      </div>

      {/* Exact Question Prompt */}
      <h2 className="font-serif-editorial text-2xl sm:text-[1.75rem] font-semibold text-[var(--ink)] leading-snug mb-2">
        {question.prompt}
      </h2>

      {question.helperText && (
        <p className="text-sm text-[var(--ink-muted)] mb-6">{question.helperText}</p>
      )}
      {!question.helperText && <div className="mb-6" />}

      {/* Input Area */}
      {question.type === 'single' && question.options && (
        <div
          role="radiogroup"
          aria-label={question.prompt}
          className="grid grid-cols-1 gap-3"
        >
          {question.options.map((option) => {
            const isSelected = stringVal === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSingleClick(option)}
                className={`w-full text-left px-4 sm:px-5 py-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 cursor-pointer min-h-[56px] ${
                  isSelected
                    ? 'border-[var(--terracotta)] bg-[var(--terracotta-soft)]/70 text-[var(--ink)] shadow-xs'
                    : 'border-[var(--border-warm)] bg-[var(--bg-paper)]/45 hover:bg-[var(--bg-paper)] hover:border-[var(--border-strong)] text-[var(--ink)]'
                }`}
              >
                <span className="text-base font-medium leading-snug">{option}</span>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'border-[var(--terracotta)] bg-[var(--terracotta)]'
                      : 'border-[var(--border-strong)] bg-white'
                  }`}
                >
                  {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {question.type === 'multiple' && question.options && (
        <div
          role="group"
          aria-label={question.prompt}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {question.options.map((option) => {
            const isChecked = arrayVal.includes(option);
            return (
              <button
                key={option}
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => handleMultiToggle(option)}
                className={`w-full text-left px-4 sm:px-5 py-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer min-h-[56px] ${
                  isChecked
                    ? 'border-[var(--forest)] bg-[var(--forest-soft)]/80 text-[var(--ink)] shadow-xs'
                    : 'border-[var(--border-warm)] bg-[var(--bg-paper)]/45 hover:bg-[var(--bg-paper)] hover:border-[var(--border-strong)] text-[var(--ink)]'
                }`}
              >
                <span className="text-base font-medium leading-snug">{option}</span>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? 'border-[var(--forest)] bg-[var(--forest)] text-white'
                      : 'border-[var(--border-strong)] bg-white text-transparent'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {question.type === 'text' && (
        <div className="space-y-2">
          <label htmlFor={`input-${question.id}`} className="sr-only">
            {question.prompt}
          </label>
          <textarea
            id={`input-${question.id}`}
            rows={4}
            maxLength={1000}
            value={stringVal}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Escreve aqui a tua resposta..."
            className="w-full rounded-2xl border-2 border-[var(--border-warm)] focus:border-[var(--terracotta)] bg-[var(--bg-paper)]/55 focus:bg-white px-4 py-3.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)]/65 transition-colors resize-y min-h-[120px]"
          />
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] px-1">
            <span>
              {question.required
                ? 'Escreve uma resposta breve e sincera com as tuas palavras.'
                : 'Se preferires, podes deixar em branco e continuar.'}
            </span>
            {stringVal.length > 700 && (
              <span className="tabular-nums">{stringVal.length}/1000</span>
            )}
          </div>
        </div>
      )}

      {/* Inline validation alert */}
      {validationError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[var(--terracotta-soft)] border border-[var(--terracotta)]/40 text-[var(--terracotta-dark)] text-sm font-medium"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}
