export enum GameState {
  INTRO = 'intro',
  SETUP = 'setup',
  GENERATING_QUIZ = 'generating_quiz',
  EDIT_QUIZ = 'edit_quiz',
  SHARE_QUIZ = 'share_quiz',
  CHARACTER_SELECTION = 'character_selection',
  PLAYING = 'playing',
  RESULTS = 'results',
  REVIEW = 'review'
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE',
  FILL_IN_THE_BLANK = 'FILL_IN_THE_BLANK',
  SHORT_ANSWER = 'SHORT_ANSWER',
}

interface BaseQuestion {
  question: string;
  explanation: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: QuestionType.MULTIPLE_CHOICE;
  options: string[];
  correctAnswer: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: QuestionType.TRUE_FALSE;
  correctAnswer: boolean;
}

export interface FillInTheBlankQuestion extends BaseQuestion {
  type: QuestionType.FILL_IN_THE_BLANK;
  correctAnswer: string;
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: QuestionType.SHORT_ANSWER;
  correctAnswer: string; // The ideal or example correct answer
}

export type Question = MultipleChoiceQuestion | TrueFalseQuestion | FillInTheBlankQuestion | ShortAnswerQuestion;


export interface Character {
  name: string;
  avatar: string;
}

export interface PlayerAnswer {
  question: string;
  answer: string;
  isCorrect: boolean;
}

export interface GameResults {
  answers: PlayerAnswer[];
  finalScore: number;
  maxStreak: number;
}

export interface Badge {
  title: string;
  icon: string;
  description: string;
}

export type QuizContent = {
  text?: string;
  file?: {
    data: string; // base64 encoded string
    mimeType: string;
  };
};