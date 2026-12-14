import type { AnalyzeApiResponse } from '../../shared/types.js';
import { buildFallbackRecommendation } from './fallbackResult.js';
import { generateGeminiRecommendation } from './gemini.js';
import { scoreResponses } from './scoring.js';
import { validateAnswers } from './validation.js';

export interface AnalyzeServiceOutcome {
  status: number;
  body: AnalyzeApiResponse;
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
  const scoring = scoreResponses(sanitizedAnswers);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      status: 200,
      body: {
        ok: true,
        data: buildFallbackRecommendation(sanitizedAnswers, scoring, 'no-api-key'),
      },
    };
  }

  try {
    const recommendation = await generateGeminiRecommendation(sanitizedAnswers, scoring, apiKey);
    return {
      status: 200,
      body: {
        ok: true,
        data: recommendation,
      },
    };
  } catch (error) {
    console.warn(
      '[analyzeService] Gemini request failed, serving local fallback:',
      error instanceof Error ? error.message : 'Unknown error',
    );
    return {
      status: 200,
      body: {
        ok: true,
        data: buildFallbackRecommendation(sanitizedAnswers, scoring, 'api-error'),
      },
    };
  }
}
