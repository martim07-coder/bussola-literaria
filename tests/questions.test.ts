import { describe, expect, it } from 'vitest';
import { QUESTIONS, REQUIRED_QUESTION_IDS } from '../shared/questions';

describe('Questionário original preservado integralmente', () => {
  it('contém exatamente 15 perguntas na ordem original', () => {
    expect(QUESTIONS).toHaveLength(15);
    expect(QUESTIONS.map((q) => q.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);
  });

  it('preserva exatamente a obrigatoriedade (P1-P12 obrigatórias, P13-P15 opcionais)', () => {
    expect(REQUIRED_QUESTION_IDS).toEqual([
      'q1',
      'q2',
      'q3',
      'q4',
      'q5',
      'q6',
      'q7',
      'q8',
      'q9',
      'q10',
      'q11',
      'q12',
    ]);
    expect(QUESTIONS.slice(12).every((q) => q.required === false)).toBe(true);
  });

  it('preserva exatamente as formulações e opções acordadas', () => {
    expect(QUESTIONS[0].prompt).toBe('Gostas de ler livros?');
    expect(QUESTIONS[0].options).toEqual(['Sim', 'Não']);

    expect(QUESTIONS[1].prompt).toBe('Quais são os teus géneros literários favoritos?');
    expect(QUESTIONS[1].type).toBe('multiple');
    expect(QUESTIONS[1].options).toEqual([
      'Ação',
      'Romance',
      'Fantasia',
      'Thriller',
      'Científico',
      'Outro',
    ]);

    expect(QUESTIONS[11].options).toEqual([
      'Livros',
      'Vídeos',
      'Fotos',
      'Notícias',
      'Todos',
      'Nenhum',
      'Outro',
    ]);

    expect(QUESTIONS[14].prompt).toBe(
      'Relativamente à pergunta anterior, achas que o tema de conversa, se fosse publicado em forma de livro, incentivaria ao teu hábito de leitura?',
    );
    expect(QUESTIONS[14].options).toEqual(['Sim', 'Não', 'Não sei']);
  });
});
