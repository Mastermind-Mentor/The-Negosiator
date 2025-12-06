export enum AppMode {
  MASTER_SALES = 'MASTER_SALES',
  SIMULATION = 'SIMULATION',
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export enum Language {
  ENGLISH = 'ENGLISH',
  INDONESIAN = 'INDONESIAN',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export interface UserProfile {
  name: string;
  age: string;
  gender: Gender;
  city: string;
  productCategory: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface GameState {
  isActive: boolean;
  mode: AppMode | null;
  difficulty: Difficulty;
  language: Language;
  userProfile?: UserProfile; // Optional, mainly for Master Sales
  timeLeft: number; // in seconds
  messages: Message[];
  isGameOver: boolean;
  winner: 'user' | 'bot' | null;
  feedback: string | null;
  dealAcceptedByBot: boolean; // Specific for Simulation mode
}

export const INITIAL_TIME = 15 * 60; // 15 minutes in seconds