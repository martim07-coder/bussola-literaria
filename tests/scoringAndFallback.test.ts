import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyzeResponses } from '../api/_lib/analyzeService';
import { buildLocalRecommendation } from '../shared/localRecommendation';
import { scoreResponses } from '../shared/scoring';
import type { AnswerMap } from '../shared/types';

const originalApiKey = process.env.GEMINI_API_KEY;
const originalApiKeys = process.env.GEMINI_API_KEYS;

afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.GEMINI_API_KEY;
  } else {
    process.env.GEMINI_API_KEY = originalApiKey;
  }
  if (originalApiKeys === undefined) {
    delete process.env.GEMINI_API_KEYS;
  } else {
    process.env.GEMINI_API_KEYS = originalApiKeys;
  }
  vi.restoreAllMocks();
});

function serializeRecommendationText(rec: ReturnType<typeof buildLocalRecommendation>): string {
  return [
    rec.generoPrincipal,
    rec.subtituloPerfil,
    rec.resumoCurto,
    rec.explicacaoPersonalizada,
    rec.sugestaoLeituraPratica,
    ...rec.caracteristicas.flatMap((c) => [c.titulo, c.descricao, c.baseNasRespostas]),
    ...rec.generosSecundarios.flatMap((g) => [g.nome, g.motivo]),
  ].join(' ');
}

describe('Motor de pontuação literária e recomendação sem jargão técnico', () => {
  it('identifica Fantasia para leitor de ficção focado em mundos mágicos', () => {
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
    const rec = buildLocalRecommendation(answers, scoring);
    expect(rec.generoPrincipal).toBe('Fantasia');
    expect(rec.explicacaoPersonalizada).toContain('Harry Potter');
    expect(rec.caracteristicas.length).toBeGreaterThanOrEqual(3);

    const fullText = serializeRecommendationText(rec);
    expect(fullText).not.toMatch(/\b(P[1-9]|P1[0-5]|IA|Gemini|fallback|algoritmo)\b/i);
  });

  it('identifica Divulgação Científica para perfil curioso por ciência e histórias reais', () => {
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

  it('trata naturalmente respostas curtas como «Sim»/«Não» e opções «Todos»/«Outro» sem citações estranhas', () => {
    const answers: AnswerMap = {
      q1: 'Não',
      q2: ['Outro'],
      q3: 'Sim',
      q4: 'Não',
      q5: 'Não',
      q6: 'Histórias Reais',
      q7: 'Sim',
      q8: 'Sim',
      q9: 'Livros Digitais',
      q10: 'Sim',
      q11: 'Livros que me façam refletir',
      q12: 'Todos',
    };

    const scoring = scoreResponses(answers);
    const rec = buildLocalRecommendation(answers, scoring);
    const fullText = serializeRecommendationText(rec);

    expect(fullText).not.toContain('«Sim»');
    expect(fullText).not.toContain('«Não»');
    expect(fullText).not.toContain('interesse em Outro');
    expect(fullText).not.toContain('através de todos');
    expect(fullText).not.toMatch(/\b(P[1-9]|P1[0-5]|IA|Gemini|fallback|algoritmo)\b/i);
  });

  it('devolve sempre resultado válido (HTTP 200) mesmo quando todos os modelos da API atingem limite 429', async () => {
    process.env.GEMINI_API_KEY = 'fake-test-key';
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => new Response('Quota exceeded', { status: 429 }));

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

    expect(fetchMock).toHaveBeenCalled();
    expect(outcome.status).toBe(200);
    expect(outcome.body.ok).toBe(true);
    if (outcome.body.ok) {
      expect(outcome.body.data.generoPrincipal).toBe('Romance');
      const rawData = outcome.body.data as unknown as Record<string, unknown>;
      expect(rawData.source).toBeUndefined();
      expect(rawData.fallbackNotice).toBeUndefined();
      expect(rawData.modelUsed).toBeUndefined();
    }
  });
});
