import type {
  AnswerMap,
  GenreId,
  LiteraryRecommendation,
  ProfileCharacteristic,
  SecondaryGenre,
} from '../../shared/types.js';
import { GENRE_CATALOG, type ScoringResult } from './scoring.js';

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

function getStr(answers: AnswerMap, id: string): string {
  const val = answers[id];
  return typeof val === 'string' ? val.trim() : '';
}

function getArr(answers: AnswerMap, id: string): string[] {
  const val = answers[id];
  return Array.isArray(val) ? val : [];
}

function hasNegativeMeaning(text: string): boolean {
  const lower = text.toLowerCase().trim();
  return /^(não|nao|nunca|nenhum|nada|nem por isso)[.!?\s]*$/i.test(lower);
}

export function buildFallbackRecommendation(
  answers: AnswerMap,
  scoring: ScoringResult,
  reason: 'no-api-key' | 'api-error',
): LiteraryRecommendation {
  const top = scoring.topGenre;
  const { signals, rankedGenres } = scoring;

  const q3 = getStr(answers, 'q3');
  const q5 = getStr(answers, 'q5');
  const q10 = getStr(answers, 'q10');
  const q13 = getStr(answers, 'q13');
  const q14 = getStr(answers, 'q14');
  const q15 = getStr(answers, 'q15');
  const q2 = getArr(answers, 'q2');

  const opening = signals.gostaDeLer
    ? `Já tens uma relação positiva com a leitura e indicaste interesse em ${q2.join(', ')}.`
    : `Indicaste que atualmente não tens o hábito ou gosto imediato de ler livros, mas as tuas respostas mostram caminhos concretos de curiosidade que se ligam naturalmente ao género ${top.nome}.`;

  const realVsFiction =
    signals.prefereRealOuFiccao === 'Histórias Reais'
      ? 'A tua preferência por histórias reais aproxima-te de obras com ligação direta a factos, experiências humanas ou conhecimento concreto.'
      : 'A tua preferência por histórias fictícias abre espaço para enredos envolventes onde a imaginação e a construção narrativa têm um papel central.';

  const depthPhrase =
    signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
      ? 'Procuras leituras que te façam refletir, o que valoriza obras com significado e impacto para além do enredo imediato.'
      : 'Valorizas livros que funcionem como um bom momento de entretenimento e ritmo envolvente para o teu dia-a-dia.';

  const openDetails: string[] = [];
  if (q3 && !hasNegativeMeaning(q3)) {
    openDetails.push(
      `Também mencionaste a ligação com adaptações audiovisuais («${q3}»), o que reforça o teu interesse por boas narrativas.`,
    );
  }
  if (signals.abordaProblemasSociais === 'sim' && q10) {
    openDetails.push(
      `Na pergunta sobre problemas da sociedade destacaste «${q10}», um sinal claro de sensibilidade social.`,
    );
  }
  if (q13) {
    openDetails.push(
      `O tipo de personagem que mais te desperta curiosidade («${q13}») encaixa bem nas figuras marcantes do género ${top.nome}.`,
    );
  }
  if (q14) {
    openDetails.push(
      `Além disso, o assunto sobre o qual conversarias durante horas («${q14}») oferece uma porta de entrada muito pessoal para novas leituras.`,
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
      baseNasRespostas: `P6 (${signals.prefereRealOuFiccao})`,
    },
    {
      titulo:
        signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
          ? 'Procura de sentido e reflexão'
          : 'Valorização do ritmo e entretenimento',
      descricao:
        signals.procuraReflexaoOuEntretenimento === 'Livros que me façam refletir'
          ? 'Esperas que uma boa história deixe ideias a pensar e alimente conversas ou perspetivas pessoais.'
          : 'Aprecias histórias fluídas, envolventes e capazes de proporcionar bons momentos de evasão.',
      baseNasRespostas: `P11 (${signals.procuraReflexaoOuEntretenimento})`,
    },
    {
      titulo: signals.temCuriosidadeGeral
        ? 'Curiosidade ampla por diversos temas'
        : 'Interesses bem focados',
      descricao: signals.temCuriosidadeGeral
        ? `Tens interesse em explorar temas variados e mostraste curiosidade em ler sobre o teu tema favorito${q5 ? ` (tendo partilhado sobre a leitura no dia-a-dia: «${q5}»)` : ''}.`
        : 'Preferes concentrar-te nos temas que realmente te dizem algo, o que torna a escolha do tema certo decisiva.',
      baseNasRespostas: `P7 (${signals.temCuriosidadeGeral ? 'Sim' : 'Não'}) e P8 (${
        signals.curiosidadeSobreTemaFavorito ? 'Sim' : 'Não'
      })`,
    },
  ];

  if (q14 || q10) {
    caracteristicas.push({
      titulo:
        signals.abordaProblemasSociais === 'sim'
          ? 'Consciência social e olhar crítico'
          : 'Preferência pelo formato e porta de entrada',
      descricao:
        signals.abordaProblemasSociais === 'sim'
          ? 'Valorizas narrativas que dialogam com questões da sociedade e experiências humanas reais.'
          : `Preferes o formato de ${signals.formatoPreferido.toLowerCase()} e acompanhas histórias sobretudo através de ${signals.portaEntradaNarrativa.toLowerCase()}.`,
      baseNasRespostas:
        signals.abordaProblemasSociais === 'sim' ? 'P10 e P12' : 'P9 e P12',
    });
  }

  const generosSecundarios: SecondaryGenre[] = rankedGenres
    .slice(1, 3)
    .filter((g) => g.pontuacao >= 45)
    .map((g) => ({
      id: g.id,
      nome: g.nome,
      compatibilidade: g.pontuacao,
      motivo:
        g.evidencias.length > 0
          ? `Compatível porque ${g.evidencias[0]}.`
          : `Combina de forma natural com o teu interesse em ${top.nome} e com as tuas escolhas em P6 e P11.`,
    }));

  const formatTip =
    signals.formatoPreferido === 'Livros Digitais'
      ? 'Experimenta começar por capítulos curtos em formato digital ou e-book'
      : 'Experimenta explorar edições curtas ou livros físicos numa visita tranquila';

  const libraryTip = signals.gostaBibliotecas
    ? 'Aproveita o teu gosto por bibliotecas ou livrarias para folhear diferentes sinopses dentro deste género.'
    : 'Não precisas de começar por livros extensos: uma pequena coletânea, novela curta ou obra ligada diretamente ao teu tema favorito é um ótimo ponto de partida.';

  const topicBridge =
    q14 && q15 !== 'Não'
      ? ` O tema que mencionaste («${q14}») é um excelente fio condutor para escolheres a primeira obra de ${top.nome}.`
      : '';

  const sugestaoLeituraPratica = `${formatTip} dentro de ${top.nome}. ${libraryTip}${topicBridge}`;

  const fallbackNotice =
    reason === 'no-api-key'
      ? 'Modo de análise local ativo: a chave da Gemini API ainda não está configurada neste ambiente, pelo que o perfil foi gerado através do motor determinístico com base nas tuas respostas.'
      : 'A ligação à inteligência artificial da Gemini esteve temporariamente indisponível ou excedeu o limite gratuito, pelo que apresentamos a análise detalhada calculada localmente a partir das tuas respostas.';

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
    source: 'local-fallback',
    fallbackNotice,
  };
}
