export type QuestionType = 'single' | 'multiple' | 'text';

export interface QuestionDefinition {
  id: string;
  number: number;
  prompt: string;
  type: QuestionType;
  required: boolean;
  options?: string[];
  helperText?: string;
}

export type AnswerValue = string | string[];
export type AnswerMap = Record<string, AnswerValue>;

export type GenreId =
  | 'acao-aventura'
  | 'romance'
  | 'fantasia'
  | 'thriller-misterio'
  | 'divulgacao-cientifica'
  | 'ficcao-cientifica'
  | 'ficcao-social'
  | 'nao-ficcao-ensaio';

export interface GenreDefinition {
  id: GenreId;
  nome: string;
  descricaoBreve: string;
}

export interface GenreScore {
  id: GenreId;
  nome: string;
  pontuacao: number;
  evidencias: string[];
}

export interface ProfileCharacteristic {
  titulo: string;
  descricao: string;
  baseNasRespostas: string;
}

export interface SecondaryGenre {
  id?: GenreId;
  nome: string;
  compatibilidade: number;
  motivo: string;
}

export interface GenreAffinityItem {
  id: GenreId;
  genero: string;
  pontuacao: number;
}

export interface LiteraryRecommendation {
  generoPrincipal: string;
  generoPrincipalId: GenreId;
  subtituloPerfil: string;
  resumoCurto: string;
  explicacaoPersonalizada: string;
  caracteristicas: ProfileCharacteristic[];
  generosSecundarios: SecondaryGenre[];
  sugestaoLeituraPratica: string;
  afinidades: GenreAffinityItem[];
  source: 'gemini' | 'local-fallback';
  modelUsed?: string;
  fallbackNotice?: string;
}

export type AnalyzeApiResponse =
  | {
      ok: true;
      data: LiteraryRecommendation;
    }
  | {
      ok: false;
      error: string;
      missingQuestionIds?: string[];
    };
