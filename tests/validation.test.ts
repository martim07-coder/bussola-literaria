import { describe, expect, it } from 'vitest';
import { validateAnswers } from '../api/_lib/validation';
import type { AnswerMap } from '../shared/types';

function makeCompleteRequiredAnswers(): AnswerMap {
  return {
    q1: 'Sim',
    q2: ['Fantasia', 'Thriller'],
    q3: 'Sim, vi a saga Harry Potter e Stranger Things.',
    q4: 'Sim',
    q5: 'Sim, ajuda a desenvolver vocabulário e criatividade.',
    q6: 'Histórias Fictícias',
    q7: 'Sim',
    q8: 'Sim',
    q9: 'Livros Físicos',
    q10: 'Sim, porque ajudam a compreender outras realidades.',
    q11: 'Livros que me façam refletir',
    q12: 'Livros',
  };
}

describe('Validação do questionário no backend', () => {
  it('aceita questionário completo apenas com P1-P12 preenchidas (P13-P15 opcionais vazias)', () => {
    const res = validateAnswers(makeCompleteRequiredAnswers());
    expect(res.valid).toBe(true);
  });

  it('rejeita quando falta uma pergunta obrigatória', () => {
    const partial = makeCompleteRequiredAnswers();
    delete partial.q10;
    const res = validateAnswers(partial);
    expect(res.valid).toBe(false);
    if (!res.valid) {
      expect(res.missingQuestionIds).toContain('q10');
    }
  });

  it('rejeita quando P2 tem array vazio ou texto tem apenas espaços', () => {
    const invalid = makeCompleteRequiredAnswers();
    invalid.q2 = [];
    invalid.q3 = '   ';
    const res = validateAnswers(invalid);
    expect(res.valid).toBe(false);
    if (!res.valid) {
      expect(res.missingQuestionIds).toEqual(['q2', 'q3']);
    }
  });

  it('rejeita opção inválida em pergunta de escolha única', () => {
    const tampered = makeCompleteRequiredAnswers();
    tampered.q1 = 'Talvez';
    const res = validateAnswers(tampered);
    expect(res.valid).toBe(false);
  });

  it('higieniza espaços em branco e ignora campos opcionais vazios', () => {
    const raw = {
      ...makeCompleteRequiredAnswers(),
      q3: '   O Senhor dos Anéis   ',
      q13: '   ',
      q14: '  Psicologia e comportamento humano  ',
      q15: 'Sim',
    };
    const res = validateAnswers(raw);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.sanitizedAnswers.q3).toBe('O Senhor dos Anéis');
      expect(res.sanitizedAnswers.q13).toBeUndefined();
      expect(res.sanitizedAnswers.q14).toBe('Psicologia e comportamento humano');
      expect(res.sanitizedAnswers.q15).toBe('Sim');
    }
  });
});
