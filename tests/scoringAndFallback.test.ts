import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyzeResponses } from '../api/_lib/analyzeService';
import { buildFallbackRecommendation } from '../api/_lib/fallbackResult';
import { scoreResponses } from '../api/_lib/scoring';
import type { AnswerMap } from '../shared/types';

const originalApiKey = process.env.GEMINI_API_KEY;

afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.GEMINI_API_KEY;
  } else {
    process.env.GEMINI_API_KEY = originalApiKey;
  }
  vi.restoreAllMocks();
});

describe('Motor de pontuação literária e fallback personalizado', () => {
  it('identifica Fantasia para leitor de ficção focado em mundos mágicos e reflexão leve', () => {
    const answers: AnswerMap = {
      q1: 'Sim',
      q2: ['Fantasia'],
      q3: 'Sim, Harry Potter e O Hobbit.',
      q4: 'Sim',
      q5: 'Sim, ajuda a viajar sem sair do lugar.',
      q6: 'Histórias Fictícias',
      q7: 'Sim',
      q8: 'Sim',
      q9: 'Livros Físicos',
      q10: 'Não muito, prefiro desligar da rotina.',
      q11: 'Livros para passar o tempo',
      q12: 'Livros',
      q13: 'Personagens com poderes mágicos e coragem.',
    };

    const scoring = scoreResponses(answers);
    expect(scoring.topGenre.id).toBe('fantasia');
    const rec = buildFallbackRecommendation(answers, scoring, 'no-api-key');
    expect(rec.generoPrincipal).toBe('Fantasia');
    expect(rec.explicacaoPersonalizada).toContain('Harry Potter');
    expect(rec.caracteristicas.length).toBeGreaterThanOrEqual(3);
  });

  it('identifica Divulgação Científica ou Não-Ficção para perfil curioso por ciência e histórias reais', () => {
    const answers: AnswerMap = {
      q1: 'Sim',
      q2: ['Científico'],
      q3: 'Documentários baseados em livros sobre astronomia.',
      q4: 'Sim',
      q5: 'Sim, mantém-nos informados e curiosos.',
      q6: 'Histórias Reais',
      q7: 'Sim',
      q8: 'Sim',
      q9: 'Livros Digitais',
      q10: 'Sim, porque ajuda a compreender desafios ambientais.',
      q11: 'Livros que me façam refletir',
      q12: 'Notícias',
      q14: 'Astronomia, natureza e ciência.',
      q15: 'Sim',
    };

    const scoring = scoreResponses(answers);
    expect(scoring.topGenre.id).toBe('divulgacao-cientifica');
    expect(scoring.rankedGenres.some((g) => g.id === 'nao-ficcao-ensaio')).toBe(true);
  });

  it('identifica Thriller e Mistério para perfil focado em suspense e investigação', () => {
    const answers: AnswerMap = {
      q1: 'Sim',
      q2: ['Thriller'],
      q3: 'Sim, Sherlock Holmes e filmes de mistério.',
      q4: 'Não',
      q5: 'Sim, estimula o raciocínio.',
      q6: 'Histórias Fictícias',
      q7: 'Sim',
      q8: 'Sim',
      q9: 'Livros Físicos',
      q10: 'Às vezes, se tiver crime ou investigação.',
      q11: 'Livros para passar o tempo',
      q12: 'Vídeos',
      q13: 'Detetives inteligentes e personagens misteriosas.',
    };

    const scoring = scoreResponses(answers);
    expect(scoring.topGenre.id).toBe('thriller-misterio');
  });

  it('acolhe participante que responde «Não» a gostar de ler e recomenda com base nos seus interesses', () => {
    const answers: AnswerMap = {
      q1: 'Não',
      q2: ['Outro'],
      q3: 'Não costumo ver, só documentários sobre futebol e desporto.',
      q4: 'Não',
      q5: 'Não muito, mas reconheço que pode ajudar a aprender coisas novas.',
      q6: 'Histórias Reais',
      q7: 'Sim',
      q8: 'Sim',
      q9: 'Livros Digitais',
      q10: 'Sim, quando falam de problemas reais dos jovens e desigualdade.',
      q11: 'Livros que me façam refletir',
      q12: 'Vídeos',
      q14: 'Futebol e histórias reais de superação.',
      q15: 'Sim',
    };

    const scoring = scoreResponses(answers);
    expect(['nao-ficcao-ensaio', 'ficcao-social']).toContain(scoring.topGenre.id);
    const rec = buildFallbackRecommendation(answers, scoring, 'no-api-key');
    expect(rec.explicacaoPersonalizada).toContain('atualmente não tens o hábito');
    expect(rec.sugestaoLeituraPratica).toContain('Futebol');
  });

  it('ativa fallback limpo quando a Gemini API falha com erro de rede/HTTP', async () => {
    process.env.GEMINI_API_KEY = 'fake-test-key';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Quota exceeded', { status: 429 }),
    );

    const outcome = await analyzeResponses({
      q1: 'Sim',
      q2: ['Romance'],
      q3: 'Sim, A Culpa é das Estrelas.',
      q4: 'Sim',
      q5: 'Sim, ajuda-me a relaxar e a sentir empatia.',
      q6: 'Histórias Fictícias',
      q7: 'Sim',
      q8: 'Sim',
      q9: 'Livros Físicos',
      q10: 'Sim, quando retratam relações e desafios familiares.',
      q11: 'Livros que me façam refletir',
      q12: 'Livros',
    });

    expect(outcome.status).toBe(200);
    expect(outcome.body.ok).toBe(true);
    if (outcome.body.ok) {
      expect(outcome.body.data.source).toBe('local-fallback');
      expect(outcome.body.data.generoPrincipal).toBe('Romance');
      expect(outcome.body.data.fallbackNotice).toBeTruthy();
    }
  });
});
