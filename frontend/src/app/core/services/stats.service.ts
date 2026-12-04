import { Injectable } from '@angular/core';
import { Entry, Tracker } from '../models/models';
import { ChartSeries, Correlation, PeriodOption, TrackerSummary } from '../models/stats.models';
import { addDays, dateRange, monthKey, parseIsoDate, startOfWeek } from '../utils/date.utils';

const dayLabel = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' });
const weekdayLabel = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' });
const monthLabel = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: '2-digit' });

export const WEEKDAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

/**
 * Calculs statistiques purs (aucun appel HTTP, aucun état).
 * Toutes les méthodes reçoivent les données en paramètre : elles sont donc faciles à tester.
 */
@Injectable({ providedIn: 'root' })
export class StatsService {
  /** L'objectif est-il atteint pour cette valeur ? */
  isGoalMet(value: number, tracker: Pick<Tracker, 'dailyGoal' | 'goalType'>): boolean {
    return tracker.goalType === 'AT_LEAST' ? value >= tracker.dailyGoal : value <= tracker.dailyGoal;
  }

  /** Ratio valeur / objectif (1 = objectif tout juste atteint). */
  progress(value: number, tracker: Pick<Tracker, 'dailyGoal'>): number {
    return tracker.dailyGoal > 0 ? value / tracker.dailyGoal : 0;
  }

  /** Saisies comprises entre deux dates incluses. */
  inRange(entries: Entry[], from: string, to: string): Entry[] {
    return entries.filter((e) => e.date >= from && e.date <= to);
  }

  /** Points du graphique pour une période, regroupés par jour, semaine ou mois. */
  series(entries: Entry[], period: Pick<PeriodOption, 'days' | 'groupBy'>, today: string): ChartSeries {
    const from = addDays(today, -(period.days - 1));
    const days = dateRange(from, today);
    const byDate = new Map(entries.map((e) => [e.date, e.value]));

    if (period.groupBy === 'day') {
      const formatter = period.days <= 7 ? weekdayLabel : dayLabel;
      return {
        labels: days.map((d) => formatter.format(parseIsoDate(d))),
        values: days.map((d) => byDate.get(d) ?? null),
      };
    }

    // Regroupement : moyenne des jours saisis dans chaque semaine / mois
    const keyOf = period.groupBy === 'week' ? startOfWeek : monthKey;
    const groups = new Map<string, number[]>();
    for (const d of days) {
      const key = keyOf(d);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      const value = byDate.get(d);
      if (value !== undefined) {
        groups.get(key)!.push(value);
      }
    }

    const labels: string[] = [];
    const values: (number | null)[] = [];
    groups.forEach((vals, key) => {
      labels.push(
        period.groupBy === 'week'
          ? `Sem. ${dayLabel.format(parseIsoDate(key))}`
          : monthLabel.format(parseIsoDate(`${key}-01`))
      );
      values.push(vals.length ? round(this.mean(vals)!) : null);
    });
    return { labels, values };
  }

  /**
   * Convertit des valeurs en pourcentage de l'objectif (100 = objectif atteint).
   * Permet de comparer deux suivis d'unités différentes sur un seul axe.
   */
  toPercentOfGoal(values: (number | null)[], goal: number): (number | null)[] {
    return values.map((v) => (v === null || goal <= 0 ? null : Math.round((v / goal) * 100)));
  }

  /** Statistiques d'un suivi sur les `days` derniers jours, comparées à la période précédente. */
  summary(entries: Entry[], tracker: Tracker, days: number, today: string): TrackerSummary {
    const from = addDays(today, -(days - 1));
    const current = this.inRange(entries, from, today);
    const previous = this.inRange(entries, addDays(from, -days), addDays(from, -1));
    const values = current.map((e) => e.value);

    const average = this.mean(values);
    const previousAverage = this.mean(previous.map((e) => e.value));
    const met = current.filter((e) => this.isGoalMet(e.value, tracker)).length;

    let best: Entry | null = null;
    for (const e of current) {
      const better = tracker.goalType === 'AT_LEAST' ? !best || e.value > best.value : !best || e.value < best.value;
      if (better) {
        best = e;
      }
    }

    return {
      average: average === null ? null : round(average),
      min: values.length ? Math.min(...values) : null,
      max: values.length ? Math.max(...values) : null,
      total: round(values.reduce((sum, v) => sum + v, 0)),
      daysLogged: current.length,
      daysInPeriod: days,
      daysGoalMet: met,
      successRate: current.length ? Math.round((met / current.length) * 100) : null,
      bestDate: best?.date ?? null,
      trend:
        average !== null && previousAverage !== null && previousAverage > 0
          ? Math.round(((average - previousAverage) / previousAverage) * 100)
          : null,
    };
  }

  /**
   * Série en cours : nombre de jours consécutifs où l'objectif est atteint.
   * Si aujourd'hui n'est pas encore validé, on compte à partir d'hier
   * (la journée n'est pas finie, la série n'est donc pas perdue).
   */
  currentStreak(entries: Entry[], tracker: Tracker, today: string): number {
    const metDays = new Set(entries.filter((e) => this.isGoalMet(e.value, tracker)).map((e) => e.date));
    let day = metDays.has(today) ? today : addDays(today, -1);
    let streak = 0;
    while (metDays.has(day)) {
      streak++;
      day = addDays(day, -1);
    }
    return streak;
  }

  /** Meilleure série de l'historique. */
  bestStreak(entries: Entry[], tracker: Tracker): number {
    const metDays = entries
      .filter((e) => this.isGoalMet(e.value, tracker))
      .map((e) => e.date)
      .sort();
    let best = 0;
    let current = 0;
    let previous: string | null = null;
    for (const day of metDays) {
      current = previous !== null && addDays(previous, 1) === day ? current + 1 : 1;
      best = Math.max(best, current);
      previous = day;
    }
    return best;
  }

  /** Moyenne par jour de la semaine (index 0 = lundi). */
  weekdayAverages(entries: Entry[]): (number | null)[] {
    const buckets: number[][] = [[], [], [], [], [], [], []];
    for (const e of entries) {
      const index = (parseIsoDate(e.date).getDay() + 6) % 7;
      buckets[index].push(e.value);
    }
    return buckets.map((b) => (b.length ? round(this.mean(b)!) : null));
  }

  /**
   * Corrélation de Pearson entre deux suivis, calculée sur les jours où les deux ont une saisie.
   * Renvoie null s'il y a moins de 5 jours en commun ou si une série est constante.
   */
  correlation(a: Entry[], b: Entry[]): Correlation | null {
    const bByDate = new Map(b.map((e) => [e.date, e.value]));
    const points = a
      .filter((e) => bByDate.has(e.date))
      .map((e) => ({ x: e.value, y: bByDate.get(e.date)!, date: e.date }));

    if (points.length < 5) {
      return null;
    }
    const meanX = this.mean(points.map((p) => p.x))!;
    const meanY = this.mean(points.map((p) => p.y))!;
    let cov = 0;
    let varX = 0;
    let varY = 0;
    for (const p of points) {
      cov += (p.x - meanX) * (p.y - meanY);
      varX += (p.x - meanX) ** 2;
      varY += (p.y - meanY) ** 2;
    }
    if (varX === 0 || varY === 0) {
      return null;
    }
    return { r: round(cov / Math.sqrt(varX * varY)), sampleSize: points.length, points };
  }

  mean(values: number[]): number | null {
    return values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
  }
}

function round(value: number, decimals = 2): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}
