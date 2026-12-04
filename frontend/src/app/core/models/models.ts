/**
 * Modèles TypeScript correspondant aux DTO de l'API Spring Boot.
 */

export type GoalType = 'AT_LEAST' | 'AT_MOST';
export type Role = 'USER' | 'ADMIN';

export interface User {
  id: number;
  displayName: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  expiresIn: number;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  displayName: string;
  email: string;
  password: string;
}

/** Un suivi : une chose mesurée chaque jour (eau, sommeil...). */
export interface Tracker {
  id: number;
  name: string;
  unit: string;
  icon: string;
  color: string;
  category: string;
  dailyGoal: number;
  goalType: GoalType;
  step: number;
  createdAt: string;
}

export type TrackerPayload = Omit<Tracker, 'id' | 'createdAt'>;

/** Modèle de suivi recommandé, proposé à la création. */
export interface TrackerTemplate {
  id: number;
  category: string;
  name: string;
  description: string;
  unit: string;
  icon: string;
  color: string;
  suggestedGoal: number;
  goalType: GoalType;
  step: number;
}

/** Une saisie : la valeur d'un suivi pour un jour donné. Date au format AAAA-MM-JJ. */
export interface Entry {
  id: number;
  trackerId: number;
  date: string;
  value: number;
  note?: string | null;
}

export interface EntryPayload {
  date: string;
  value: number;
  note?: string | null;
}

/** Format des erreurs renvoyées par l'API. */
export interface ApiError {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string> | null;
  path?: string;
}
