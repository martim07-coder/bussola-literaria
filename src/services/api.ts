import type { AnalyzeApiResponse, AnswerMap, LiteraryRecommendation } from '../../shared/types';

const CLIENT_TIMEOUT_MS = 35_000;

export class ApiRequestError extends Error {
  missingQuestionIds?: string[];

  constructor(message: string, missingQuestionIds?: string[]) {
    super(message);
    this.name = 'ApiRequestError';
    this.missingQuestionIds = missingQuestionIds;
  }
}

export async function submitQuestionnaire(answers: AnswerMap): Promise<LiteraryRecommendation> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ answers }),
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => null)) as AnalyzeApiResponse | null;

    if (!response.ok || !payload || !payload.ok) {
      const errorMessage =
        payload && !payload.ok
          ? payload.error
          : 'Não foi possível concluir a análise neste momento. Por favor, tenta novamente.';
      const missingIds = payload && !payload.ok ? payload.missingQuestionIds : undefined;
      throw new ApiRequestError(errorMessage, missingIds);
    }

    return payload.data;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiRequestError(
        'A análise demorou mais tempo do que o esperado. Verifica a tua ligação e tenta novamente.',
      );
    }
    throw new ApiRequestError(
      'Não foi possível comunicar com o servidor. Verifica a tua ligação à internet e tenta novamente.',
    );
  } finally {
    window.clearTimeout(timer);
  }
}
