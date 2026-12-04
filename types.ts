
export type QuestionType = 'MCQ' | 'MULTI' | 'TEXT' | 'ORDER';

export interface GameScenario {
  id: string;
  title: string;
  description: string;
  skills: string[]; // New: List of topics involved (e.g., 'SQLi', 'Phishing')
  questions: GameQuestion[];
}

export interface GameQuestion {
  id: number;
  type: QuestionType;
  text: string;
  options?: string[]; // For MCQ, MULTI, ORDER
  correctOrder?: string[]; // For ORDER
  correctOptions?: string[]; // For MCQ, MULTI (used for local checking fallback)
}

// Alias GameQuestion to Question for compatibility with other components
export type Question = GameQuestion;

export interface GameState {
  health: number; // Integrity/Stealth
  resource: number; // Budget/Intel
  log: string[];
}

export interface GradingResponse {
  score: number; // 0-100
  isAcceptable: boolean; // > 80
  ungraded?: boolean;
  feedback: string;
  hint?: string;
  consequences: {
    healthChange: number;
    resourceChange: number;
    narrative: string;
  };
}

// Added for ResultCard.tsx
export interface GradingResult {
  score: number;
  feedback: string;
  details: {
    questionId: number;
    correct: boolean;
    explanation: string;
  }[];
}
