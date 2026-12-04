/** Périodes proposées sur la page de détail d'un suivi. */
export type Period = '7d' | '30d' | '90d' | '365d';

export interface PeriodOption {
  value: Period;
  label: string;
  days: number;
  /** Regroupement des points du graphique. */
  groupBy: 'day' | 'week' | 'month';
}

export const PERIODS: PeriodOption[] = [
  { value: '7d', label: '7 jours', days: 7, groupBy: 'day' },
  { value: '30d', label: '30 jours', days: 30, groupBy: 'day' },
  { value: '90d', label: '3 mois', days: 90, groupBy: 'week' },
  { value: '365d', label: '1 an', days: 365, groupBy: 'month' },
];

/** Données prêtes à être dessinées par le graphique. */
export interface ChartSeries {
  labels: string[];
  /** null = aucune saisie ce jour / cette période. */
  values: (number | null)[];
}

export interface TrackerSummary {
  average: number | null;
  min: number | null;
  max: number | null;
  total: number;
  daysLogged: number;
  daysInPeriod: number;
  daysGoalMet: number;
  /** Pourcentage des jours saisis où l'objectif est atteint (0-100). */
  successRate: number | null;
  bestDate: string | null;
  /** Évolution de la moyenne par rapport à la période précédente, en % (null si incalculable). */
  trend: number | null;
}

export interface Correlation {
  /** Coefficient de Pearson entre -1 et 1. */
  r: number;
  /** Nombre de jours où les deux suivis ont une saisie. */
  sampleSize: number;
  points: { x: number; y: number; date: string }[];
}

export type AdviceLevel = 'success' | 'info' | 'warning';

export interface Advice {
  level: AdviceLevel;
  icon: string;
  title: string;
  message: string;
}
