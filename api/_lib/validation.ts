import { QUESTIONS } from '../../shared/questions.js';
import type { AnswerMap } from '../../shared/types.js';

export type ValidationResult =
  | {
      valid: true;
      sanitizedAnswers: AnswerMap;
    }
  | {
      valid: false;
      error: string;
      missingQuestionIds: string[];
    };

const MAX_TEXT_LENGTH = 1000;

export function validateAnswers(rawAnswers: unknown): ValidationResult {
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
    return {
      valid: false,
      error: 'Os dados das respostas são inválidos ou estão em falta.',
      missingQuestionIds: QUESTIONS.filter((q) => q.required).map((q) => q.id),
    };
  }

  const input = rawAnswers as Record<string, unknown>;
  const sanitizedAnswers: AnswerMap = {};
  const missingQuestionIds: string[] = [];

  for (const question of QUESTIONS) {
    const rawValue = input[question.id];

    if (question.type === 'multiple') {
      const allowed = new Set(question.options ?? []);
      const items = Array.isArray(rawValue)
        ? Array.from(
            new Set(
              rawValue
                .filter((item): item is string => typeof item === 'string')
                .map((item) => item.trim())
                .filter((item) => allowed.has(item)),
            ),
          )
        : [];

      if (question.required && items.length === 0) {
        missingQuestionIds.push(question.id);
      } else if (items.length > 0) {
        sanitizedAnswers[question.id] = items;
      }
      continue;
    }

    if (question.type === 'single') {
      const allowed = new Set(question.options ?? []);
      const value = typeof rawValue === 'string' ? rawValue.trim() : '';

      if (!value) {
        if (question.required) {
          missingQuestionIds.push(question.id);
        }
        continue;
      }

      if (!allowed.has(value)) {
        return {
          valid: false,
          error: `A opção selecionada na pergunta ${question.number} não é válida.`,
          missingQuestionIds: [question.id],
        };
      }

      sanitizedAnswers[question.id] = value;
      continue;
    }

    // Text question
    const textValue = typeof rawValue === 'string' ? rawValue.trim().slice(0, MAX_TEXT_LENGTH) : '';
    if (!textValue) {
      if (question.required) {
        missingQuestionIds.push(question.id);
      }
      continue;
    }

    sanitizedAnswers[question.id] = textValue;
  }

  if (missingQuestionIds.length > 0) {
    return {
      valid: false,
      error: `Faltam responder a ${missingQuestionIds.length} pergunta(s) obrigatória(s).`,
      missingQuestionIds,
    };
  }

  return {
    valid: true,
    sanitizedAnswers,
  };
}
