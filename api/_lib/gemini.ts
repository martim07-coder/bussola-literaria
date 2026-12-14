import { QUESTIONS } from '../../shared/questions.js';
import type {
  AnswerMap,
  GenreId,
  LiteraryRecommendation,
  ProfileCharacteristic,
  SecondaryGenre,
} from '../../shared/types.js';
import { GENRE_CATALOG, type ScoringResult } from './scoring.js';

const DEFAULT_MODEL_PRIORITY = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-2.5-flash',
];

const REQUEST_TIMEOUT_MS = 14_000;

interface GeminiRawPayload {
  generoPrincipalId?: string;
  subtituloPerfil?: string;
  resumoCurto?: string;
  explicacaoPersonalizada?: string;
  caracteristicas?: Array<{
    titulo?: string;
    descricao?: string;
    baseNasRespostas?: string;
  }>;
  generosSecundarios?: Array<{
    id?: string;
    nome?: string;
    compatibilidade?: number;
    motivo?: string;
  }>;
  sugestaoLeituraPratica?: string;
}

const VALID_GENRE_IDS = new Set<GenreId>(Object.keys(GENRE_CATALOG) as GenreId[]);

function isValidGenreId(value: unknown): value is GenreId {
  return typeof value === 'string' && VALID_GENRE_IDS.has(value as GenreId);
}

function buildModelList(): string[] {
  const envModel = process.env.GEMINI_MODEL?.trim();
  const list = envModel ? [envModel, ...DEFAULT_MODEL_PRIORITY] : DEFAULT_MODEL_PRIORITY;
  return Array.from(new Set(list));
}

function formatAnswersForPrompt(answers: AnswerMap): string {
  return QUESTIONS.map((q) => {
    const val = answers[q.id];
    const formatted = Array.isArray(val)
      ? val.join(', ')
      : typeof val === 'string' && val.trim()
        ? val.trim()
        : '(Sem resposta — pergunta opcional)';
    return `${q.number}. ${q.prompt}\n   Resposta: ${formatted}`;
  }).join('\n');
}

function buildPrompt(answers: AnswerMap, scoring: ScoringResult): string {
  const scoresSummary = scoring.rankedGenres
    .map((g, index) => {
      const ev = g.evidencias.length > 0 ? g.evidencias.join('; ') : 'pontuação base';
      return `${index + 1}. ${g.nome} [id: ${g.id}] — ${g.pontuacao}% (sinais: ${ev})`;
    })
    .join('\n');

  const catalogLines = (Object.keys(GENRE_CATALOG) as GenreId[])
    .map((id) => `- ${id}: ${GENRE_CATALOG[id].nome} (${GENRE_CATALOG[id].descricaoBreve})`)
    .join('\n');

  return `És um(a) mediador(a) cultural e especialista em animação socioeducativa em Portugal.
Estás a analisar as respostas de um(a) participante a um questionário literário para identificar o género literário que melhor corresponde ao seu perfil real.

REGRAS OBRIGATÓRIAS DE RIGOR E VERACIDADE:
1. Escreve sempre em português europeu (PT-PT), num tom próximo, caloroso, claro e encorajador, tratando o(a) participante por «tu».
2. Fundamenta TODAS as afirmações estritamente nas respostas reais do(a) participante. NUNCA inventes livros lidos, autores, títulos específicos não mencionados ou gostos que não constem nas respostas.
3. Se o(a) participante respondeu «Não» em «Gostas de ler livros?», valida essa sinceridade sem qualquer julgamento e mostra como o género recomendado liga diretamente com aquilo que já desperta a sua curiosidade (filmes/séries indicados, temas favoritos, formato preferido ou tipo de histórias).
4. Escolhe o campo "generoPrincipalId" obrigatoriamente de entre os 8 IDs canónicos listados abaixo. Respeita a liderança da pontuação determinística, salvo se as respostas abertas justificarem claramente o 2.º classificado.
5. Em "caracteristicas", apresenta entre 3 e 4 características concretas e reais do perfil de leitura/curiosidade, preenchendo "baseNasRespostas" com a referência clara às perguntas correspondentes (ex.: «P2, P6 e P11»).
6. Em "generosSecundarios", inclui 1 ou 2 géneros secundários genuinamente compatíveis (com "compatibilidade" entre 45 e 90 e "motivo" fundamentado nas respostas). Se nenhum género secundário fizer sentido, devolve lista vazia [].
7. Em "sugestaoLeituraPratica", oferece um convite prático e realista adequado ao hábito, curiosidade, formato (físico/digital) e porta de entrada preferida (P1, P4, P8, P9, P12, P14, P15), sem inventar títulos fictícios.

CATÁLOGO CANÓNICO DE GÉNEROS LITERÁRIOS:
${catalogLines}

RESPOSTAS DO(A) PARTICIPANTE:
${formatAnswersForPrompt(answers)}

PONTUAÇÃO DETERMINÍSTICA DE APOIO:
${scoresSummary}`;
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: [
    'generoPrincipalId',
    'subtituloPerfil',
    'resumoCurto',
    'explicacaoPersonalizada',
    'caracteristicas',
    'generosSecundarios',
    'sugestaoLeituraPratica',
  ],
  properties: {
    generoPrincipalId: {
      type: 'STRING',
      enum: Object.keys(GENRE_CATALOG),
    },
    subtituloPerfil: { type: 'STRING' },
    resumoCurto: { type: 'STRING' },
    explicacaoPersonalizada: { type: 'STRING' },
    caracteristicas: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['titulo', 'descricao', 'baseNasRespostas'],
        properties: {
          titulo: { type: 'STRING' },
          descricao: { type: 'STRING' },
          baseNasRespostas: { type: 'STRING' },
        },
      },
    },
    generosSecundarios: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'nome', 'compatibilidade', 'motivo'],
        properties: {
          id: { type: 'STRING', enum: Object.keys(GENRE_CATALOG) },
          nome: { type: 'STRING' },
          compatibilidade: { type: 'INTEGER' },
          motivo: { type: 'STRING' },
        },
      },
    },
    sugestaoLeituraPratica: { type: 'STRING' },
  },
};

function extractJsonText(apiResponse: unknown): string {
  const candidate = (
    apiResponse as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    }
  )?.candidates?.[0];

  const text = candidate?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!text) {
    throw new Error('Resposta vazia da Gemini API');
  }

  return text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
}

function validateAndNormalizePayload(
  raw: GeminiRawPayload,
  scoring: ScoringResult,
  modelUsed: string,
): LiteraryRecommendation {
  const generoPrincipalId: GenreId = isValidGenreId(raw.generoPrincipalId)
    ? raw.generoPrincipalId
    : scoring.topGenre.id;

  const explicacaoPersonalizada = raw.explicacaoPersonalizada?.trim() ?? '';
  const resumoCurto = raw.resumoCurto?.trim() ?? '';
  const subtituloPerfil = raw.subtituloPerfil?.trim() ?? '';
  const sugestaoLeituraPratica = raw.sugestaoLeituraPratica?.trim() ?? '';

  if (
    explicacaoPersonalizada.length < 60 ||
    resumoCurto.length < 20 ||
    subtituloPerfil.length < 4 ||
    sugestaoLeituraPratica.length < 30
  ) {
    throw new Error('Resposta incompleta recebida do modelo Gemini');
  }

  const caracteristicas: ProfileCharacteristic[] = (Array.isArray(raw.caracteristicas)
    ? raw.caracteristicas
    : []
  )
    .filter(
      (c) =>
        typeof c?.titulo === 'string' &&
        c.titulo.trim() &&
        typeof c?.descricao === 'string' &&
        c.descricao.trim() &&
        typeof c?.baseNasRespostas === 'string' &&
        c.baseNasRespostas.trim(),
    )
    .slice(0, 4)
    .map((c) => ({
      titulo: c.titulo!.trim(),
      descricao: c.descricao!.trim(),
      baseNasRespostas: c.baseNasRespostas!.trim(),
    }));

  if (caracteristicas.length < 2) {
    throw new Error('Características insuficientes na resposta do modelo Gemini');
  }

  const generosSecundarios: SecondaryGenre[] = (Array.isArray(raw.generosSecundarios)
    ? raw.generosSecundarios
    : []
  )
    .filter(
      (g) =>
        typeof g?.nome === 'string' &&
        g.nome.trim() &&
        typeof g?.motivo === 'string' &&
        g.motivo.trim() &&
        g.id !== generoPrincipalId,
    )
    .slice(0, 2)
    .map((g) => {
      const validId = isValidGenreId(g.id) ? g.id : undefined;
      return {
        id: validId,
        nome: validId ? GENRE_CATALOG[validId].nome : g.nome!.trim(),
        compatibilidade:
          typeof g.compatibilidade === 'number'
            ? Math.min(95, Math.max(35, Math.round(g.compatibilidade)))
            : 72,
        motivo: g.motivo!.trim(),
      };
    });

  return {
    generoPrincipal: GENRE_CATALOG[generoPrincipalId].nome,
    generoPrincipalId,
    subtituloPerfil,
    resumoCurto,
    explicacaoPersonalizada,
    caracteristicas,
    generosSecundarios,
    sugestaoLeituraPratica,
    afinidades: scoring.rankedGenres.slice(0, 5).map((g) => ({
      id: g.id,
      genero: g.nome,
      pontuacao: g.pontuacao,
    })),
    source: 'gemini',
    modelUsed,
  };
}

async function callSingleModel(
  model: string,
  apiKey: string,
  prompt: string,
): Promise<GeminiRawPayload> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 1400,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`Gemini HTTP ${response.status} (${model}): ${errBody.slice(0, 220)}`);
    }

    const data = (await response.json()) as unknown;
    const jsonText = extractJsonText(data);
    return JSON.parse(jsonText) as GeminiRawPayload;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateGeminiRecommendation(
  answers: AnswerMap,
  scoring: ScoringResult,
  apiKey: string,
): Promise<LiteraryRecommendation> {
  const models = buildModelList();
  const prompt = buildPrompt(answers, scoring);
  let lastError: unknown;

  for (const model of models) {
    try {
      const rawPayload = await callSingleModel(model, apiKey, prompt);
      return validateAndNormalizePayload(rawPayload, scoring, model);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Não foi possível obter resposta da Gemini API.');
}
