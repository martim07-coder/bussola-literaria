import { QUESTIONS } from '../../shared/questions.js';
import { GENRE_CATALOG, type ScoringResult } from '../../shared/scoring.js';
import type {
  AnswerMap,
  GenreId,
  LiteraryRecommendation,
  ProfileCharacteristic,
  SecondaryGenre,
} from '../../shared/types.js';

interface ModelSpec {
  id: string;
  supportsJsonSchema: boolean;
}

const PRIMARY_FLASH_MODELS: ModelSpec[] = [
  { id: 'gemini-3.5-flash-lite', supportsJsonSchema: true },
  { id: 'gemini-3.8-flash', supportsJsonSchema: true },
  { id: 'gemini-3.6-flash', supportsJsonSchema: true },
  { id: 'gemini-2.5-flash', supportsJsonSchema: true },
];

const HIGH_RPM_GEMMA_MODELS: ModelSpec[] = [
  { id: 'gemma-4-26b-a4b-it', supportsJsonSchema: false },
  { id: 'gemma-4-31b-it', supportsJsonSchema: false },
  { id: 'gemma-3-27b-it', supportsJsonSchema: false },
];

const PER_ATTEMPT_TIMEOUT_MS = 6_500;
const TOTAL_AI_BUDGET_MS = 11_500;
const RATE_LIMIT_COOLDOWN_MS = 35_000;

// In-memory rotation & cooldown state shared across requests on warm instances
let roundRobinCounter = 0;
const modelCooldownUntil = new Map<string, number>();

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

export function collectConfiguredApiKeys(): string[] {
  const multi = process.env.GEMINI_API_KEYS?.split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  const single = process.env.GEMINI_API_KEY?.trim();
  const combined = [...(multi ?? []), ...(single ? [single] : [])];
  return Array.from(new Set(combined));
}

function buildRotatedModels(): ModelSpec[] {
  const envModel = process.env.GEMINI_MODEL?.trim();
  const startIdx = roundRobinCounter % PRIMARY_FLASH_MODELS.length;
  roundRobinCounter = (roundRobinCounter + 1) % 10_000;

  const rotatedFlash = [
    ...PRIMARY_FLASH_MODELS.slice(startIdx),
    ...PRIMARY_FLASH_MODELS.slice(0, startIdx),
  ];

  const baseList: ModelSpec[] = envModel
    ? [
        { id: envModel, supportsJsonSchema: !envModel.startsWith('gemma-') },
        ...rotatedFlash,
        ...HIGH_RPM_GEMMA_MODELS,
      ]
    : [...rotatedFlash, ...HIGH_RPM_GEMMA_MODELS];

  const seen = new Set<string>();
  return baseList.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

function formatAnswersForPrompt(answers: AnswerMap): string {
  return QUESTIONS.map((q) => {
    const val = answers[q.id];
    const formatted = Array.isArray(val)
      ? val.join(', ')
      : typeof val === 'string' && val.trim()
        ? val.trim()
        : '(Sem resposta — opcional)';
    return `- ${q.prompt}\n  Resposta: ${formatted}`;
  }).join('\n');
}

function buildPrompt(answers: AnswerMap, scoring: ScoringResult, strictJsonHint: boolean): string {
  const scoresSummary = scoring.rankedGenres
    .map((g, index) => {
      const ev = g.evidencias.length > 0 ? g.evidencias.join('; ') : 'afinidade geral';
      return `${index + 1}. ${g.nome} [id: ${g.id}] — ${g.pontuacao}% (${ev})`;
    })
    .join('\n');

  const catalogLines = (Object.keys(GENRE_CATALOG) as GenreId[])
    .map((id) => `- ${id}: ${GENRE_CATALOG[id].nome} (${GENRE_CATALOG[id].descricaoBreve})`)
    .join('\n');

  const jsonInstruction = strictJsonHint
    ? `
FORMATO DE RESPOSTA:
Responde APENAS com um objeto JSON válido (sem texto antes nem depois e sem blocos markdown), com exatamente estas chaves:
{
  "generoPrincipalId": "um dos 8 ids canónicos",
  "subtituloPerfil": "subtítulo editorial curto em itálico conceitual",
  "resumoCurto": "frase-resumo de 1 a 2 linhas",
  "explicacaoPersonalizada": "texto corrido personalizado em português europeu",
  "caracteristicas": [
    { "titulo": "...", "descricao": "...", "baseNasRespostas": "frase curta natural de 3 a 7 palavras" }
  ],
  "generosSecundarios": [
    { "id": "id canónico diferente do principal", "nome": "Nome do género", "compatibilidade": 78, "motivo": "..." }
  ],
  "sugestaoLeituraPratica": "convite prático personalizado à leitura"
}`
    : '';

  return `Redige um perfil literário editorial personalizado em português europeu (PT-PT) para um(a) participante que acabou de preencher um questionário sobre preferências de leitura.

REGRAS OBRIGATÓRIAS:
1. Escreve em português europeu (PT-PT) natural, próximo e elegante, tratando sempre o(a) participante por «tu».
2. Começa diretamente pela análise das suas preferências — NUNCA uses saudações como «Olá!», «Bem-vindo(a)!» nem fales na primeira pessoa («Como mediador...», «É um prazer...»).
3. NUNCA menciones inteligência artificial, IA, algoritmo, modelo, sistema, pontuação, cálculos ou códigos de perguntas (nunca escrevas «P1», «P2», «P6», «pergunta 10», etc.).
4. Fundamenta TODAS as frases estritamente nas respostas reais abaixo. Nunca inventes títulos de livros, autores ou hábitos que o(a) participante não tenha indicado.
5. Se o(a) participante respondeu «Não» a gostar de ler livros, acolhe essa resposta naturalmente e mostra como o género escolhido se liga aos seus interesses reais (filmes/séries mencionados, temas de conversa, curiosidade ou formato preferido).
6. Escolhe "generoPrincipalId" obrigatoriamente de entre os 8 IDs canónicos abaixo, respeitando a liderança da afinidade principal salvo se as respostas abertas justificarem claramente o 2.º classificado.
7. Em "caracteristicas", inclui 3 a 4 características concretas e preenche "baseNasRespostas" com uma etiqueta humana curta e natural (3 a 7 palavras, ex.: «Preferência por histórias fictícias», «Gosto por leituras reflexivas», «Curiosidade por novos temas»).
8. Em "generosSecundarios", inclui 1 ou 2 géneros secundários genuinamente compatíveis (compatibilidade entre 45 e 90).
9. Em "sugestaoLeituraPratica", dá uma sugestão prática e realista adaptada ao formato (físico/digital), gosto por bibliotecas/livrarias e interesses indicados, sem inventar títulos fictícios.

CATÁLOGO CANÓNICO DE GÉNEROS LITERÁRIOS:
${catalogLines}

RESPOSTAS DO(A) PARTICIPANTE:
${formatAnswersForPrompt(answers)}

AFINIDADES LITERÁRIAS IDENTIFICADAS:
${scoresSummary}${jsonInstruction}`;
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

function extractJsonObject(apiResponse: unknown): GeminiRawPayload {
  const candidate = (
    apiResponse as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    }
  )?.candidates?.[0];

  const rawText = candidate?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!rawText) {
    throw new Error('Empty response payload');
  }

  const stripped = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  const firstBrace = stripped.indexOf('{');
  const lastBrace = stripped.lastIndexOf('}');
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? stripped.slice(firstBrace, lastBrace + 1)
      : stripped;

  return JSON.parse(jsonSlice) as GeminiRawPayload;
}

function sanitizeEditorialText(text: string): string {
  return text
    .replace(/^(olá[!.,:\s]*|ola[!.,:\s]*)/i, '')
    .replace(/^(como mediador\(a\)[^.?!]*[.?!]\s*)/i, '')
    .replace(/\s*\(?\bP(?:1[0-5]|[1-9])\b(?:\s*(?:,|e|a|-)\s*\bP(?:1[0-5]|[1-9])\b)*\)?/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function sanitizeBasisTag(text: string, fallbackIndex: number): string {
  const cleaned = text
    .replace(/\bP(?:1[0-5]|[1-9])\b/g, '')
    .replace(/^(base:\s*|nas respostas?\s*|e\s+|,\s*)/i, '')
    .replace(/[(),]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned.length >= 6) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  const defaults = [
    'Preferências de leitura',
    'Estilo de histórias favorito',
    'Curiosidade e interesses pessoais',
    'Hábitos e formato preferido',
  ];
  return defaults[fallbackIndex % defaults.length];
}

function containsDisallowedTechnicalTerm(text: string): boolean {
  return /\b(inteligência artificial|inteligencia artificial|gemini|algoritmo|fallback)\b/i.test(
    text,
  );
}

function validateAndNormalizePayload(
  raw: GeminiRawPayload,
  scoring: ScoringResult,
): LiteraryRecommendation {
  const generoPrincipalId: GenreId = isValidGenreId(raw.generoPrincipalId)
    ? raw.generoPrincipalId
    : scoring.topGenre.id;

  const explicacaoPersonalizada = sanitizeEditorialText(raw.explicacaoPersonalizada ?? '');
  const resumoCurto = sanitizeEditorialText(raw.resumoCurto ?? '');
  const subtituloPerfil = sanitizeEditorialText(raw.subtituloPerfil ?? '');
  const sugestaoLeituraPratica = sanitizeEditorialText(raw.sugestaoLeituraPratica ?? '');

  if (
    explicacaoPersonalizada.length < 60 ||
    resumoCurto.length < 20 ||
    subtituloPerfil.length < 4 ||
    sugestaoLeituraPratica.length < 30
  ) {
    throw new Error('Incomplete recommendation payload');
  }

  if (
    containsDisallowedTechnicalTerm(
      `${explicacaoPersonalizada} ${resumoCurto} ${subtituloPerfil} ${sugestaoLeituraPratica}`,
    )
  ) {
    throw new Error('Disallowed technical wording in payload');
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
    .map((c, idx) => ({
      titulo: sanitizeEditorialText(c.titulo!),
      descricao: sanitizeEditorialText(c.descricao!),
      baseNasRespostas: sanitizeBasisTag(c.baseNasRespostas!, idx),
    }));

  if (caracteristicas.length < 2) {
    throw new Error('Insufficient characteristics in payload');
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
        nome: validId ? GENRE_CATALOG[validId].nome : sanitizeEditorialText(g.nome!),
        compatibilidade:
          typeof g.compatibilidade === 'number'
            ? Math.min(95, Math.max(35, Math.round(g.compatibilidade)))
            : 72,
        motivo: sanitizeEditorialText(g.motivo!),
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
  };
}

class HttpStatusError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function callSingleModel(
  spec: ModelSpec,
  apiKey: string,
  answers: AnswerMap,
  scoring: ScoringResult,
  timeoutMs: number,
): Promise<GeminiRawPayload> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const prompt = buildPrompt(answers, scoring, !spec.supportsJsonSchema);

  const generationConfig = spec.supportsJsonSchema
    ? {
        temperature: 0.45,
        maxOutputTokens: 1300,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      }
    : {
        temperature: 0.4,
        maxOutputTokens: 1300,
      };

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      spec.id,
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
        generationConfig,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new HttpStatusError(
        response.status,
        `Upstream HTTP ${response.status} (${spec.id}): ${errBody.slice(0, 180)}`,
      );
    }

    const data = (await response.json()) as unknown;
    return extractJsonObject(data);
  } finally {
    clearTimeout(timer);
  }
}

export async function generateGeminiRecommendation(
  answers: AnswerMap,
  scoring: ScoringResult,
  apiKeys: string | string[],
): Promise<LiteraryRecommendation> {
  const keys = Array.isArray(apiKeys) ? apiKeys.filter(Boolean) : [apiKeys].filter(Boolean);
  if (keys.length === 0) {
    throw new Error('No API key provided');
  }

  const models = buildRotatedModels();
  const startedAt = Date.now();
  let lastError: unknown;

  for (const spec of models) {
    const cooldownTarget = modelCooldownUntil.get(spec.id) ?? 0;
    if (Date.now() < cooldownTarget) {
      continue;
    }

    for (const key of keys) {
      const elapsed = Date.now() - startedAt;
      const remaining = TOTAL_AI_BUDGET_MS - elapsed;
      if (remaining < 1_800) {
        throw lastError instanceof Error ? lastError : new Error('AI budget exhausted');
      }

      try {
        const timeoutMs = Math.min(PER_ATTEMPT_TIMEOUT_MS, remaining);
        const rawPayload = await callSingleModel(spec, key, answers, scoring, timeoutMs);
        return validateAndNormalizePayload(rawPayload, scoring);
      } catch (error) {
        lastError = error;
        if (error instanceof HttpStatusError && (error.status === 429 || error.status === 503)) {
          modelCooldownUntil.set(spec.id, Date.now() + RATE_LIMIT_COOLDOWN_MS);
          // Try next key only if non-429 or continue across keys? Wait: 429 is per-project,
          // unless keys belong to different projects, so trying next key is fine only if >1 key.
        } else if (error instanceof HttpStatusError && error.status === 404) {
          modelCooldownUntil.set(spec.id, Date.now() + 300_000);
          break;
        }
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to complete upstream generation');
}
