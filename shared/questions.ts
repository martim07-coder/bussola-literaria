import type { AnswerMap, QuestionDefinition } from './types';

export const QUESTIONS: QuestionDefinition[] = [
  {
    id: 'q1',
    number: 1,
    prompt: 'Gostas de ler livros?',
    type: 'single',
    required: true,
    options: ['Sim', 'Não'],
  },
  {
    id: 'q2',
    number: 2,
    prompt: 'Quais são os teus géneros literários favoritos?',
    type: 'multiple',
    required: true,
    options: ['Ação', 'Romance', 'Fantasia', 'Thriller', 'Científico', 'Outro'],
    helperText: 'Podes selecionar uma ou mais opções.',
  },
  {
    id: 'q3',
    number: 3,
    prompt: 'Já viste algum filme/série baseado num livro?',
    type: 'text',
    required: true,
  },
  {
    id: 'q4',
    number: 4,
    prompt: 'Gostas de visitar bibliotecas ou livrarias?',
    type: 'single',
    required: true,
    options: ['Sim', 'Não'],
  },
  {
    id: 'q5',
    number: 5,
    prompt: 'Consideras que a leitura é importante no teu dia-a-dia? Se sim porquê?',
    type: 'text',
    required: true,
  },
  {
    id: 'q6',
    number: 6,
    prompt: 'Gostas mais de histórias reais ou fictícias?',
    type: 'single',
    required: true,
    options: ['Histórias Reais', 'Histórias Fictícias'],
  },
  {
    id: 'q7',
    number: 7,
    prompt: 'Tens curiosidade para descobrir mais sobre diversos temas?',
    type: 'single',
    required: true,
    options: ['Sim', 'Não'],
  },
  {
    id: 'q8',
    number: 8,
    prompt: 'Se existisse um livro sobre o teu tema favorito, terias curiosidade em lê-lo?',
    type: 'single',
    required: true,
    options: ['Sim', 'Não'],
  },
  {
    id: 'q9',
    number: 9,
    prompt: 'Se tivesses o hábito de ler, gostarias de livros físicos ou digitais?',
    type: 'single',
    required: true,
    options: ['Livros Físicos', 'Livros Digitais'],
  },
  {
    id: 'q10',
    number: 10,
    prompt: 'Gostas de livros que abordam problemas da sociedade? Se sim, porquê?',
    type: 'text',
    required: true,
  },
  {
    id: 'q11',
    number: 11,
    prompt: 'Preferes livros que te façam refletir ou que sirvam apenas de entretenimento?',
    type: 'single',
    required: true,
    options: ['Livros que me façam refletir', 'Livros para passar o tempo'],
  },
  {
    id: 'q12',
    number: 12,
    prompt: 'Preferes conhecer histórias através dos livros, vídeos, fotos ou notícias?',
    type: 'single',
    required: true,
    options: ['Livros', 'Vídeos', 'Fotos', 'Notícias', 'Todos', 'Nenhum', 'Outro'],
  },
  {
    id: 'q13',
    number: 13,
    prompt: 'Que tipo de personagem te desperta mais curiosidade nos livros/histórias?',
    type: 'text',
    required: false,
    helperText: 'Pergunta opcional — podes responder livremente ou avançar.',
  },
  {
    id: 'q14',
    number: 14,
    prompt: 'Qual é o assunto sobre o qual conseguirias passar horas a conversar? Porquê?',
    type: 'text',
    required: false,
    helperText: 'Pergunta opcional — podes responder livremente ou avançar.',
  },
  {
    id: 'q15',
    number: 15,
    prompt:
      'Relativamente à pergunta anterior, achas que o tema de conversa, se fosse publicado em forma de livro, incentivaria ao teu hábito de leitura?',
    type: 'single',
    required: false,
    options: ['Sim', 'Não', 'Não sei'],
    helperText: 'Pergunta opcional — clica novamente na opção selecionada se quiseres limpar a escolha.',
  },
];

export const REQUIRED_QUESTION_IDS = QUESTIONS.filter((q) => q.required).map((q) => q.id);

export function isQuestionAnswered(question: QuestionDefinition, answers: AnswerMap): boolean {
  const value = answers[question.id];
  if (question.type === 'multiple') {
    return Array.isArray(value) && value.length > 0;
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return false;
}
