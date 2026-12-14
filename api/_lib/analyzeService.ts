import { QUESTIONS } from '../../shared/questions.js';
import { buildLocalRecommendation } from '../../shared/localRecommendation.js';
import { scoreResponses } from '../../shared/scoring.js';
import type { AnalyzeApiResponse, AnswerMap, LiteraryRecommendation } from '../../shared/types.js';
import { collectConfiguredApiKeys, generateGeminiRecommendation } from './gemini.js';
import { validateAnswers } from './validation.js';

export interface AnalyzeServiceOutcome {
  status: number;
  body: AnalyzeApiResponse;
}

const MAX_CACHE_ENTRIES = 100;
const responseCache = new Map<string, LiteraryRecommendation>();

function buildCacheKey(answers: AnswerMap): string {
  return QUESTIONS.map((q) => {
    const val = answers[q.id];
    if (Array.isArray(val)) {
      return `${q.id}:${[...val].sort().join('|')}`;
    }
    if (typeof val === 'string') {
      return `${q.id}:${val.trim().toLowerCase()}`;
    }
    return `${q.id}:`;
  }).join(';;');
}

function getCachedRecommendation(key: string): LiteraryRecommendation | undefined {
  const hit = responseCache.get(key);
  if (!hit) return undefined;
  // Refresh insertion order for lightweight LRU behavior
  responseCache.delete(key);
  responseCache.set(key, hit);
  return hit;
}

function setCachedRecommendation(key: string, value: LiteraryRecommendation): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) {
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(key, value);
}

export async function analyzeResponses(rawAnswers: unknown): Promise<AnalyzeServiceOutcome> {
  const validation = validateAnswers(rawAnswers);
  if (!validation.valid) {
    return {
      status: 400,
      body: {
        ok: false,
        error: validation.error,
        missingQuestionIds: validation.missingQuestionIds,
      },
    };
  }

  const { sanitizedAnswers } = validation;
  const cacheKey = buildCacheKey(sanitizedAnswers);
  const cached = getCachedRecommendation(cacheKey);
  if (cached) {
    return {
      status: 200,
      body: {
        ok: true,
        data: cached,
      },
    };
  }

  const scoring = scoreResponses(sanitizedAnswers);
  const apiKeys = collectConfiguredApiKeys();

  if (apiKeys.length === 0) {
    return {
      status: 200,
      body: {
        ok: true,
        data: buildLocalRecommendation(sanitizedAnswers, scoring),
      },
    };
  }

  try {
    const recommendation = await generateGeminiRecommendation(sanitizedAnswers, scoring, apiKeys);
    setCachedRecommendation(cacheKey, recommendation);
    return {
      status: 200,
      body: {
        ok: true,
        data: recommendation,
      },
    };
  } catch (error) {
    console.warn(
      '[analyzeService] Serving local literary recommendation:',
      error instanceof Error ? error.message : 'Unknown error',
    );
    return {
      status: 200,
      body: {
        ok: true,
        data: buildLocalRecommendation(sanitizedAnswers, scoring),
      },
    };
  }
}
