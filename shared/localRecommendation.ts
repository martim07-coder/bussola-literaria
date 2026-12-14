import { GENRE_CATALOG, type ScoringResult } from './scoring.js';
import type {
  AnswerMap,
  GenreId,
  LiteraryRecommendation,
  ProfileCharacteristic,
  SecondaryGenre,
} from './types.js';

const PROFILE_SUBTITLES: Record<GenreId, string> = {
  'acao-aventura': 'Leitura em movimento, coragem e descoberta',
  romance: 'Histórias centradas nas emoções e nos laços humanos',
  fantasia: 'Imaginação sem fronteiras e novos mundos por explorar',
  'thriller-misterio': 'Curiosidade atenta, suspense e enigmas por decifrar',
  'divulgacao-cientifica': 'Olhar curioso sobre a ciência e o funcionamento do mundo',
  'ficcao-cientifica': 'Ideias sobre o futuro, a tecnologia e a condição humana',
  'ficcao-social': 'Narrativas ligadas à realidade que despertam empatia e reflexão',
  'nao-ficcao-ensaio': 'Histórias reais, ideias e perspetivas sobre a vida e a sociedade',
};

const GENRE_BRIDGE_SENTENCE: Record<GenreId, string> = {
  'acao-aventura':
    'O género de Ação e Aventura destaca-se pelo ritmo vivo, desafios constantes e personagens que avançam perante o inesperado.',
  romance:
    'O Romance coloca no centro as relações humanas, os afetos e as transformações emocionais das personagens.',
  fantasia:
    'A Fantasia abre portas a universos criativos, onde a imaginação cria regras próprias sem perder a ligação às emoções humanas.',
  'thriller-misterio':
    'O Thriller e Mistério prende a atenção através de enigmas, pistas e reviravoltas que convidam o leitor a antecipar cada passo.',
  'divulgacao-cientifica':
    'A Divulgação Científica e Conhecimento transforma descobertas, fenómenos e ideias complexas em leituras acessíveis e cativantes.',
  'ficcao-cientifica':
    'A Ficção Científica une imaginação e pensamento científico para explorar futuros possíveis e dilemas do nosso tempo.',
  'ficcao-social':
    'A Ficção Contemporânea e Crítica Social parte de histórias próximas da vida real para despertar empatia e olhar crítico sobre o mundo.',
  'nao-ficcao-ensaio':
    'A Não-Ficção, Biografias e Ensaio aproxima a leitura de experiências vividas, factos reais e ideias que enriquecem a conversa.',
};

function getStr(answers: AnswerMap, id: string): string {
  const val = answers[id];
  return typeof val === 'string' ? val.trim() : '';
}

function getArr(answers: AnswerMap, id: string): string[] {
  const val = answers[id];
  return Array.isArray(val) ? val : [];
}

function formatListPt(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} e ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

function isTrivialShortResponse(text: string): boolean {
  const normalized = text
    .toLowerCase()
    .trim()
    .replace(/[.!?…]+$/g, '');

  if (!normalized) return true;
  if (normalized.length <= 4) return true;

  return /^(sim|nao|não|talvez|nao sei|não sei|nenhum|nenhuma|nada|nunca|as vezes|às vezes|depende|ok|bom|fixe|normal)$/i.test(
    normalized,
  );
}

function isAffirmativeText(text: string): boolean {
  const lower = text.toLowerCase().trim();
  return (
    lower.startsWith('sim') ||
    lower.startsWith('já') ||
    lower.startsWith('ja') ||
    lower.startsWith('vários') ||
    lower.startsWith('varios')
  );
}

function describeStoryChannel(option: string): string {
  switch (option) {
    case 'Livros':
      return 'acompanhas histórias sobretudo através dos livros';
    case 'Vídeos':
      return 'preferes descobrir histórias em formato de vídeo';
    case 'Fotos':
      return 'sentes especial interesse por histórias contadas através de imagens e fotografia';
    case 'Notícias':
      return 'procuras histórias ligadas à atualidade e às notícias';
    case 'Todos':
      return 'aprecias conhecer histórias em múltiplos formatos — livros, vídeos, fotos e notícias';
    case 'Nenhum':
      return 'ainda não encontraste um meio habitual que te cative para acompanhar histórias';
    default:
      return 'tens abertura para descobrir histórias por formatos alternativos';
  }
}

export function buildLocalRecommendation(
  answers: AnswerMap,
  scoring: ScoringResult,
): LiteraryRecommendation {
  const top = scoring.topGenre;
  const { signals, rankedGenres } = scoring;

  const q3 = getStr(answers, 'q3');
  const q5 = getStr(answers, 'q5');
  const q10 = getStr(answers, 'q10');
  const q13 = getStr(answers, 'q13');
  const q14 = getStr(answers, 'q14');
  const q15 = getStr(answers, 'q15');
  const q2 = getArr(answers, 'q2').filter((g) => g !== 'Outro');

  const genresMention =
    q2.length > 0
      ? `e mostraste preferência por ${formatListPt(q2)}`
      : 'e mostraste abertura a explorar caminhos literários diferentes dos mais comuns';

  const opening = signals.gostaDeLer
    ? `Já tens uma relação positiva com a leitura ${genresMention}. ${GENRE_BRIDGE_SENTENCE[top.id]}`
    : `Indicaste que atualmente não tens o hábito de ler livros, mas as tuas respostas mostram interesses claros que se ligam naturalmente a ${top.nome}. ${GENRE_BRIDGE_SENTENCE[top.id]}`;

  const realVsFiction =
    signals.prefereRealOuFiccao === 'Histórias Reais'
      ? 'A tua inclinação para histórias reais aproxima-te de obras com ligação direta a factos, experiências humanas ou conhecimento concreto.'
      : 'A tua preferência por histórias fictícias abre espaço para enredos envolventes onde a imaginação e a construção narrativa têm um papel central.';

  const depthPhrase =
    signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
      ? 'Procuras leituras que te façam refletir, o que valoriza obras com significado e impacto para além do enredo imediato.'
      : 'Valorizas livros que funcionem como um bom momento de entretenimento e ritmo envolvente para o teu dia a dia.';

  const openDetails: string[] = [];
  if (q3 && !isTrivialShortResponse(q3)) {
    openDetails.push(
      `A referência audiovisual que partilhaste («${q3}») confirma o tipo de atmosfera e narrativa que mais te prende a atenção.`,
    );
  } else if (q3 && isAffirmativeText(q3)) {
    openDetails.push(
      'O facto de já acompanhares filmes ou séries baseados em livros mostra que as boas histórias já fazem parte dos teus interesses.',
    );
  }

  if (signals.abordaProblemasSociais === 'sim') {
    if (q10 && !isTrivialShortResponse(q10)) {
      openDetails.push(
        `A tua perspetiva sobre livros que abordam problemas da sociedade («${q10}») reforça a importância que dás a temas com relevância humana.`,
      );
    } else {
      openDetails.push(
        'Também revelaste interesse por leituras que abordam problemas da sociedade, acrescentando profundidade às tuas escolhas.',
      );
    }
  }

  if (q13 && !isTrivialShortResponse(q13)) {
    openDetails.push(
      `O tipo de personagem que mais te desperta curiosidade («${q13}») encaixa com naturalidade nas figuras centrais de ${top.nome}.`,
    );
  }

  if (q14 && !isTrivialShortResponse(q14)) {
    openDetails.push(
      `Além disso, o assunto sobre o qual conversarias durante horas («${q14}») oferece uma porta de entrada muito pessoal para futuras leituras.`,
    );
  }

  const explicacaoPersonalizada = [opening, realVsFiction, depthPhrase, ...openDetails].join(' ');

  const caracteristicas: ProfileCharacteristic[] = [
    {
      titulo:
        signals.prefereRealOuFiccao === 'Histórias Reais'
          ? 'Ligação ao real e ao concreto'
          : 'Abertura à imaginação narrativa',
      descricao:
        signals.prefereRealOuFiccao === 'Histórias Reais'
          ? 'Sentes maior identificação quando as histórias partem de acontecimentos, pessoas ou temas ligados ao mundo real.'
          : 'Envolves-te mais facilmente quando a narrativa cria mundos, situações ou personagens ficcionais cativantes.',
      baseNasRespostas:
        signals.prefereRealOuFiccao === 'Histórias Reais'
          ? 'Preferência por histórias reais'
          : 'Preferência por histórias fictícias',
    },
    {
      titulo:
        signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
          ? 'Procura de sentido e reflexão'
          : 'Valorização do ritmo e entretenimento',
      descricao:
        signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
          ? 'Esperas que uma boa história deixe ideias a pensar e alimente conversas ou perspetivas pessoais.'
          : 'Aprecias histórias fluidas, envolventes e capazes de proporcionar bons momentos de descontração.',
      baseNasRespostas:
        signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
          ? 'Leituras que fazem refletir'
          : 'Leituras para passar o tempo',
    },
    {
      titulo: signals.temCuriosidadeGeral
        ? 'Curiosidade ampla por diversos temas'
        : 'Interesses bem definidos',
      descricao: signals.temCuriosidadeGeral
        ? 'Tens vontade de descobrir assuntos variados e mostraste curiosidade em explorar um livro sobre o teu tema favorito.'
        : 'Preferes concentrar-te nos temas que realmente te dizem algo, tornando a escolha do assunto certo decisiva.',
      baseNasRespostas: signals.temCuriosidadeGeral
        ? 'Curiosidade por diversos temas'
        : 'Interesses focados num tema favorito',
    },
  ];

  caracteristicas.push({
    titulo:
      signals.abordaProblemasSociais === 'sim'
        ? 'Sensibilidade social e espírito crítico'
        : 'Formato e porta de entrada preferidos',
    descricao:
      signals.abordaProblemasSociais === 'sim'
        ? `Valorizas histórias ligadas às questões da sociedade e ${describeStoryChannel(signals.portaEntradaNarrativa)}.`
        : `Preferes o formato de ${signals.formatoPreferido.toLowerCase()} e ${describeStoryChannel(signals.portaEntradaNarrativa)}.`,
    baseNasRespostas:
      signals.abordaProblemasSociais === 'sim'
        ? 'Interesse por temas da sociedade'
        : `Preferência por ${signals.formatoPreferido.toLowerCase()}`,
  });

  const generosSecundarios: SecondaryGenre[] = rankedGenres
    .slice(1, 3)
    .filter((g) => g.pontuacao >= 45)
    .map((g) => ({
      id: g.id,
      nome: g.nome,
      compatibilidade: g.pontuacao,
      motivo:
        g.evidencias.length > 0
          ? `Combina contigo porque ${g.evidencias[0]}.`
          : `Complementa de forma natural o teu interesse em ${top.nome} e o estilo de histórias que procuras.`,
    }));

  const formatTip =
    signals.formatoPreferido === 'Livros Digitais'
      ? 'Experimenta começar por capítulos curtos em formato digital ou e-book'
      : 'Experimenta explorar edições curtas em formato físico numa leitura tranquila';

  const libraryTip = signals.gostaBibliotecas
    ? 'Aproveita o teu gosto por bibliotecas ou livrarias para folhear diferentes sinopses dentro deste género.'
    : 'Não precisas de começar por livros extensos: uma obra breve, um livro de contos ou uma edição ligada diretamente aos teus interesses é um ótimo ponto de partida.';

  const topicBridge =
    q14 && !isTrivialShortResponse(q14) && q15 !== 'Não'
      ? ` O tema que destacaste («${q14}») é um excelente fio condutor para escolheres a primeira leitura de ${top.nome}.`
      : q5 && !isTrivialShortResponse(q5) && signals.curiosidadeSobreTemaFavorito
        ? ` Escolher uma história ligada ao que mais te desperta interesse é a forma mais natural de dar esse primeiro passo.`
        : '';

  const sugestaoLeituraPratica = `${formatTip} dentro de ${top.nome}. ${libraryTip}${topicBridge}`;

  return {
    generoPrincipal: top.nome,
    generoPrincipalId: top.id,
    subtituloPerfil: PROFILE_SUBTITLES[top.id],
    resumoCurto: GENRE_CATALOG[top.id].descricaoBreve,
    explicacaoPersonalizada,
    caracteristicas: caracteristicas.slice(0, 4),
    generosSecundarios,
    sugestaoLeituraPratica,
    afinidades: rankedGenres.slice(0, 5).map((g) => ({
      id: g.id,
      genero: g.nome,
      pontuacao: g.pontuacao,
    })),
  };
}
