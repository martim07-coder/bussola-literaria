import type { AnswerMap, GenreDefinition, GenreId, GenreScore } from '../../shared/types.js';

export const GENRE_CATALOG: Record<GenreId, GenreDefinition> = {
  'acao-aventura': {
    id: 'acao-aventura',
    nome: 'Ação e Aventura',
    descricaoBreve: 'Narrativas dinâmicas com ritmo intenso, desafios, viagens e superação.',
  },
  romance: {
    id: 'romance',
    nome: 'Romance',
    descricaoBreve: 'Histórias centradas nas relações humanas, afetos, emoções e conflitos pessoais.',
  },
  fantasia: {
    id: 'fantasia',
    nome: 'Fantasia',
    descricaoBreve: 'Mundos imaginários, magia, mitologias e jornadas épicas fora do comum.',
  },
  'thriller-misterio': {
    id: 'thriller-misterio',
    nome: 'Thriller e Mistério',
    descricaoBreve: 'Enredos de suspense, investigação, enigmas e reviravoltas psicológicas.',
  },
  'divulgacao-cientifica': {
    id: 'divulgacao-cientifica',
    nome: 'Divulgação Científica e Conhecimento',
    descricaoBreve: 'Obras acessíveis que explicam como funciona o mundo, a ciência, a natureza e a mente.',
  },
  'ficcao-cientifica': {
    id: 'ficcao-cientifica',
    nome: 'Ficção Científica',
    descricaoBreve: 'Histórias que imaginam futuros possíveis, tecnologia, espaço e impactos humanos.',
  },
  'ficcao-social': {
    id: 'ficcao-social',
    nome: 'Ficção Contemporânea e Crítica Social',
    descricaoBreve: 'Romances e contos enraizados na realidade atual que provocam empatia e reflexão social.',
  },
  'nao-ficcao-ensaio': {
    id: 'nao-ficcao-ensaio',
    nome: 'Não-Ficção, Biografias e Ensaio',
    descricaoBreve: 'Relatos reais, testemunhos, história e textos de ideias ligados à vida em sociedade.',
  },
};

export interface ReaderSignals {
  gostaDeLer: boolean;
  generosSelecionados: string[];
  gostaBibliotecas: boolean;
  prefereRealOuFiccao: 'Histórias Reais' | 'Histórias Fictícias';
  temCuriosidadeGeral: boolean;
  curiosidadeSobreTemaFavorito: boolean;
  formatoPreferido: 'Livros Físicos' | 'Livros Digitais';
  procuraReflexaoOuEntretenimento: 'Livros que me façam refletir' | 'Livros para passar o tempo';
  portaEntradaNarrativa: string;
  abordaProblemasSociais: 'sim' | 'nao' | 'neutro';
  incentivariaComTemaPessoal?: 'Sim' | 'Não' | 'Não sei';
}

export interface ScoringResult {
  rankedGenres: GenreScore[];
  topGenre: GenreScore;
  signals: ReaderSignals;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getStringAnswer(answers: AnswerMap, id: string): string {
  const val = answers[id];
  return typeof val === 'string' ? val.trim() : '';
}

function getArrayAnswer(answers: AnswerMap, id: string): string[] {
  const val = answers[id];
  return Array.isArray(val) ? val : [];
}

function classifyAffirmativeResponse(rawText: string): 'sim' | 'nao' | 'neutro' {
  const text = normalizeText(rawText);
  if (!text) return 'neutro';

  const negativeOnly = /^(nao|não|nunca|nem por isso|nada|nenhum|dispenso|nao gosto|nao muito)[.!?\s]*$/i;
  if (negativeOnly.test(text) || text.startsWith('nao,') || text.startsWith('nao ')) {
    if (!text.includes('mas ') && !text.includes('embora ') && !text.includes('depende')) {
      return 'nao';
    }
  }

  if (
    text.startsWith('sim') ||
    text.includes('gosto') ||
    text.includes('importante') ||
    text.includes('porque') ||
    text.includes('ajuda') ||
    text.includes('refletir') ||
    text.includes('consciencia') ||
    text.includes('mundo') ||
    text.includes('sociedade') ||
    text.includes('realidade')
  ) {
    return 'sim';
  }

  return text.length > 12 ? 'sim' : 'neutro';
}

interface KeywordRule {
  genre: GenreId;
  patterns: RegExp[];
  points: number;
  label: string;
}

const KEYWORD_RULES: KeywordRule[] = [
  {
    genre: 'thriller-misterio',
    patterns: [
      /\bmisterio\b/,
      /\bsuspense\b/,
      /\bthriller\b/,
      /\bdetetive\b/,
      /\bcrime\b/,
      /\bpolicial\b/,
      /\binvestigac/,
      /\bterror\b/,
      /\bpsicologic/,
      /\bsherlock\b/,
      /\bdesaparec/,
      /\bsegredo/,
    ],
    points: 16,
    label: 'referência a mistério, crime ou suspense nas respostas abertas',
  },
  {
    genre: 'fantasia',
    patterns: [
      /\bfantasia\b/,
      /\bmagia\b/,
      /\bmagic/,
      /\bdragao\b/,
      /\bdragoes\b/,
      /\bharry potter\b/,
      /\bsenhor dos aneis\b/,
      /\bhobbit\b/,
      /\bmitologia\b/,
      /\bfantastic/,
      /\bmundos?\b/,
      /\bmedieval\b/,
      /\bfeiticeir/,
      /\bpercy jackson\b/,
    ],
    points: 16,
    label: 'interesse por universos imaginários, magia ou fantasia nas respostas abertas',
  },
  {
    genre: 'romance',
    patterns: [
      /\bromance\b/,
      /\bamor\b/,
      /\bpaixao\b/,
      /\brelacoes?\b/,
      /\bsentimento/,
      /\bemocoes?\b/,
      /\bcoracao\b/,
      /\bapaixon/,
      /\bcasal\b/,
      /\borgulho e preconceito\b/,
      /\bculpa e das estrelas\b/,
    ],
    points: 16,
    label: 'interesse por relações humanas, emoções ou romance nas respostas abertas',
  },
  {
    genre: 'ficcao-cientifica',
    patterns: [
      /\bficcao cientifica\b/,
      /\bespaco\b/,
      /\bfuturo\b/,
      /\bdistopia\b/,
      /\btecnologia\b/,
      /\binteligencia artificial\b/,
      /\buniverso\b/,
      /\bplaneta/,
      /\bjogos da fome\b/,
      /\bhunger games\b/,
      /\bdune\b/,
      /\bstranger things\b/,
      /\bmaze runner\b/,
      /\binterstellar\b/,
      /\brobo/,
    ],
    points: 16,
    label: 'afinidade com temas futuristas, tecnologia ou ficção científica nas respostas abertas',
  },
  {
    genre: 'divulgacao-cientifica',
    patterns: [
      /\bciencia\b/,
      /\bcientific/,
      /\bastronomia\b/,
      /\bbiologia\b/,
      /\bfisica\b/,
      /\bmedicina\b/,
      /\bcuriosidade/,
      /\bnatureza\b/,
      /\bambiente\b/,
      /\bcosmos\b/,
      /\bneurociencia\b/,
      /\bsaude\b/,
      /\bdescoberta/,
    ],
    points: 15,
    label: 'curiosidade científica e vontade de compreender fenómenos do mundo',
  },
  {
    genre: 'acao-aventura',
    patterns: [
      /\bacao\b/,
      /\baventura\b/,
      /\bheroi/,
      /\bheroina/,
      /\bbatalha\b/,
      /\bviagem\b/,
      /\bviagens\b/,
      /\bperigo\b/,
      /\bmisss?ao\b/,
      /\bsobrevivencia\b/,
      /\bcoragem\b/,
      /\badrenalina\b/,
      /\bpiratas\b/,
    ],
    points: 15,
    label: 'interesse por ação, aventura, superação e ritmo dinâmico',
  },
  {
    genre: 'ficcao-social',
    patterns: [
      /\bsociedade\b/,
      /\bdesigualdade\b/,
      /\binjustica\b/,
      /\bempatia\b/,
      /\bjuventude\b/,
      /\bcomunidade\b/,
      /\bhumanidade\b/,
      /\bpreconceito\b/,
      /\bsaude mental\b/,
      /\bfamilia\b/,
      /\bdireitos\b/,
      /\bproblema/,
      /\b1984\b/,
      /\bo diário\b/,
    ],
    points: 14,
    label: 'sensibilidade para questões sociais e humanas nas respostas abertas',
  },
  {
    genre: 'nao-ficcao-ensaio',
    patterns: [
      /\bbiografia\b/,
      /\bhistoria real\b/,
      /\bhistorias reais\b/,
      /\bdocumentario\b/,
      /\bpolitica\b/,
      /\bfilosofia\b/,
      /\bpsicologia\b/,
      /\bcultura\b/,
      /\bdesporto\b/,
      /\bfutebol\b/,
      /\bmusica\b/,
      /\barte\b/,
      /\bveridico\b/,
      /\bdiario de anne frank\b/,
      /\btestemunho\b/,
    ],
    points: 15,
    label: 'interesse por factos, experiências reais, cultura ou temas de sociedade',
  },
];

export function scoreResponses(answers: AnswerMap): ScoringResult {
  const rawScores: Record<GenreId, number> = {
    'acao-aventura': 10,
    romance: 10,
    fantasia: 10,
    'thriller-misterio': 10,
    'divulgacao-cientifica': 10,
    'ficcao-cientifica': 10,
    'ficcao-social': 10,
    'nao-ficcao-ensaio': 10,
  };

  const evidences: Record<GenreId, string[]> = {
    'acao-aventura': [],
    romance: [],
    fantasia: [],
    'thriller-misterio': [],
    'divulgacao-cientifica': [],
    'ficcao-cientifica': [],
    'ficcao-social': [],
    'nao-ficcao-ensaio': [],
  };

  const addPoints = (genre: GenreId, points: number, reason?: string) => {
    rawScores[genre] += points;
    if (reason && !evidences[genre].includes(reason)) {
      evidences[genre].push(reason);
    }
  };

  const q1 = getStringAnswer(answers, 'q1');
  const q2 = getArrayAnswer(answers, 'q2');
  const q3 = getStringAnswer(answers, 'q3');
  const q4 = getStringAnswer(answers, 'q4');
  const q5 = getStringAnswer(answers, 'q5');
  const q6 = getStringAnswer(answers, 'q6') as 'Histórias Reais' | 'Histórias Fictícias';
  const q7 = getStringAnswer(answers, 'q7');
  const q8 = getStringAnswer(answers, 'q8');
  const q9 = getStringAnswer(answers, 'q9') as 'Livros Físicos' | 'Livros Digitais';
  const q10 = getStringAnswer(answers, 'q10');
  const q11 = getStringAnswer(answers, 'q11') as
    | 'Livros que me façam refletir'
    | 'Livros para passar o tempo';
  const q12 = getStringAnswer(answers, 'q12');
  const q13 = getStringAnswer(answers, 'q13');
  const q14 = getStringAnswer(answers, 'q14');
  const q15 = getStringAnswer(answers, 'q15') as 'Sim' | 'Não' | 'Não sei' | '';

  // Q2: Explicit favourite literary genres
  const hasFictionBias = q6 === 'Histórias Fictícias';
  for (const selected of q2) {
    switch (selected) {
      case 'Ação':
        addPoints('acao-aventura', 34, 'escolheste «Ação» nos teus géneros favoritos (P2)');
        break;
      case 'Romance':
        addPoints('romance', 34, 'escolheste «Romance» nos teus géneros favoritos (P2)');
        break;
      case 'Fantasia':
        addPoints('fantasia', 34, 'escolheste «Fantasia» nos teus géneros favoritos (P2)');
        addPoints('ficcao-cientifica', 8);
        break;
      case 'Thriller':
        addPoints('thriller-misterio', 34, 'escolheste «Thriller» nos teus géneros favoritos (P2)');
        break;
      case 'Científico':
        if (hasFictionBias) {
          addPoints(
            'ficcao-cientifica',
            30,
            'combinaste «Científico» (P2) com preferência por «Histórias Fictícias» (P6)',
          );
          addPoints(
            'divulgacao-cientifica',
            26,
            'escolheste «Científico» nos teus géneros favoritos (P2)',
          );
        } else {
          addPoints(
            'divulgacao-cientifica',
            34,
            'escolheste «Científico» nos teus géneros favoritos (P2)',
          );
          addPoints('ficcao-cientifica', 14);
        }
        break;
      case 'Outro':
        addPoints('ficcao-social', 12, 'mostraste abertura a outros géneros fora das opções comuns (P2)');
        addPoints('nao-ficcao-ensaio', 12, 'mostraste abertura a outros géneros fora das opções comuns (P2)');
        break;
    }
  }

  // Q6: Real vs Fictional stories
  if (q6 === 'Histórias Reais') {
    addPoints('nao-ficcao-ensaio', 22, 'preferes «Histórias Reais» (P6)');
    addPoints('divulgacao-cientifica', 16, 'preferes «Histórias Reais» (P6)');
    addPoints('ficcao-social', 12, 'procuras histórias ligadas à vida real (P6)');
  } else if (q6 === 'Histórias Fictícias') {
    addPoints('fantasia', 14, 'preferes «Histórias Fictícias» (P6)');
    addPoints('ficcao-cientifica', 14, 'preferes «Histórias Fictícias» (P6)');
    addPoints('acao-aventura', 10, 'preferes «Histórias Fictícias» (P6)');
    addPoints('romance', 10, 'preferes «Histórias Fictícias» (P6)');
    addPoints('thriller-misterio', 10, 'preferes «Histórias Fictícias» (P6)');
  }

  // Q11: Reflection vs Entertainment
  if (q11 === 'Livros que me façam refletir') {
    addPoints('ficcao-social', 18, 'procuras livros que te façam refletir (P11)');
    addPoints('nao-ficcao-ensaio', 16, 'procuras livros que te façam refletir (P11)');
    addPoints('divulgacao-cientifica', 12, 'valorizas leitura que estimule o pensamento (P11)');
    addPoints('ficcao-cientifica', 10, 'valorizas temas que convidam à reflexão (P11)');
  } else if (q11 === 'Livros para passar o tempo') {
    addPoints('acao-aventura', 14, 'procuras leitura envolvente para entretenimento (P11)');
    addPoints('thriller-misterio', 14, 'procuras leitura envolvente para passar o tempo (P11)');
    addPoints('romance', 12, 'procuras leitura leve e envolvente (P11)');
    addPoints('fantasia', 12, 'procuras mundos envolventes para entreter (P11)');
  }

  // Q7: Curiosity about diverse topics
  if (q7 === 'Sim') {
    addPoints('divulgacao-cientifica', 10, 'tens curiosidade em descobrir diversos temas (P7)');
    addPoints('nao-ficcao-ensaio', 10, 'tens curiosidade em descobrir diversos temas (P7)');
    addPoints('ficcao-cientifica', 6);
  }

  // Q10: Books about society's problems
  const socialSignal = classifyAffirmativeResponse(q10);
  if (socialSignal === 'sim') {
    addPoints('ficcao-social', 20, 'mostraste interesse por livros que abordam problemas da sociedade (P10)');
    addPoints('nao-ficcao-ensaio', 12, 'valorizas temas ligados aos problemas da sociedade (P10)');
  } else if (socialSignal === 'nao') {
    rawScores['ficcao-social'] = Math.max(4, rawScores['ficcao-social'] - 6);
  }

  // Q12: Preferred storytelling medium
  if (q12 === 'Notícias') {
    addPoints('nao-ficcao-ensaio', 12, 'preferes acompanhar histórias através de «Notícias» (P12)');
    addPoints('ficcao-social', 8, 'acompanhas histórias da atualidade através de «Notícias» (P12)');
  } else if (q12 === 'Vídeos') {
    addPoints('acao-aventura', 6, 'tens afinidade com narrativas visuais e dinâmicas (P12)');
    addPoints('thriller-misterio', 5);
    addPoints('fantasia', 5);
  } else if (q12 === 'Fotos') {
    addPoints('nao-ficcao-ensaio', 5);
    addPoints('romance', 4);
  }

  // Open-text keyword matching across Q3, Q5, Q10, Q13, Q14
  const combinedOpenText = normalizeText([q3, q5, q10, q13, q14].filter(Boolean).join(' '));
  if (combinedOpenText) {
    for (const rule of KEYWORD_RULES) {
      const matched = rule.patterns.some((pattern) => pattern.test(combinedOpenText));
      if (matched) {
        addPoints(rule.genre, rule.points, rule.label);
      }
    }
  }

  // Normalize to clean 0-100 affinity scale (preserving ranking)
  const entries = (Object.keys(rawScores) as GenreId[]).map((id) => ({
    id,
    raw: rawScores[id],
  }));
  const maxRaw = Math.max(...entries.map((e) => e.raw), 1);

  const rankedGenres: GenreScore[] = entries
    .map(({ id, raw }) => {
      const normalized = Math.min(96, Math.max(22, Math.round((raw / maxRaw) * 92)));
      return {
        id,
        nome: GENRE_CATALOG[id].nome,
        pontuacao: normalized,
        evidencias: evidences[id],
      };
    })
    .sort((a, b) => b.pontuacao - a.pontuacao);

  return {
    rankedGenres,
    topGenre: rankedGenres[0],
    signals: {
      gostaDeLer: q1 === 'Sim',
      generosSelecionados: q2,
      gostaBibliotecas: q4 === 'Sim',
      prefereRealOuFiccao: q6,
      temCuriosidadeGeral: q7 === 'Sim',
      curiosidadeSobreTemaFavorito: q8 === 'Sim',
      formatoPreferido: q9,
      procuraReflexaoOuEntretenimento: q11,
      portaEntradaNarrativa: q12,
      abordaProblemasSociais: socialSignal,
      incentivariaComTemaPessoal: q15 || undefined,
    },
  };
}
