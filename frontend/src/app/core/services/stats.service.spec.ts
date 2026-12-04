import { TestBed } from '@angular/core/testing';
import { Entry, Tracker } from '../models/models';
import { PERIODS } from '../models/stats.models';
import { StatsService } from './stats.service';

describe('StatsService', () => {
  let service: StatsService;

  const water: Tracker = {
    id: 1,
    name: 'Eau',
    unit: 'L',
    icon: '💧',
    color: '#0ea5e9',
    category: 'WATER',
    dailyGoal: 2,
    goalType: 'AT_LEAST',
    step: 0.25,
    createdAt: '2026-01-01T00:00:00',
  };
  const screen: Tracker = { ...water, id: 2, name: 'Écran', unit: 'h', dailyGoal: 3, goalType: 'AT_MOST' };

  const entry = (date: string, value: number, trackerId = 1): Entry => ({ id: Math.random(), trackerId, date, value });

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StatsService);
  });

  it('isGoalMet respecte le sens de l\'objectif', () => {
    expect(service.isGoalMet(2, water)).toBeTrue();
    expect(service.isGoalMet(1.5, water)).toBeFalse();
    expect(service.isGoalMet(2.5, screen)).toBeTrue();
    expect(service.isGoalMet(4, screen)).toBeFalse();
  });

  it('currentStreak compte les jours consécutifs atteints', () => {
    const entries = [entry('2026-12-01', 2.5), entry('2026-12-02', 2), entry('2026-12-03', 2.1)];
    expect(service.currentStreak(entries, water, '2026-12-03')).toBe(3);
  });

  it('currentStreak ne casse pas la série si aujourd\'hui n\'est pas encore saisi', () => {
    const entries = [entry('2026-12-01', 2.5), entry('2026-12-02', 2)];
    expect(service.currentStreak(entries, water, '2026-12-03')).toBe(2);
  });

  it('currentStreak s\'arrête à un jour non atteint', () => {
    const entries = [entry('2026-11-30', 3), entry('2026-12-01', 1), entry('2026-12-02', 2), entry('2026-12-03', 2)];
    expect(service.currentStreak(entries, water, '2026-12-03')).toBe(2);
  });

  it('bestStreak trouve la plus longue série', () => {
    const entries = [
      entry('2026-11-01', 2),
      entry('2026-11-02', 2),
      entry('2026-11-03', 2),
      entry('2026-11-05', 2),
    ];
    expect(service.bestStreak(entries, water)).toBe(3);
  });

  it('summary calcule moyenne, taux de réussite et tendance', () => {
    const entries = [
      // semaine précédente : moyenne 1
      entry('2026-11-24', 1),
      entry('2026-11-25', 1),
      // semaine en cours (27/11 -> 03/12) : moyenne 2
      entry('2026-12-01', 1),
      entry('2026-12-02', 2),
      entry('2026-12-03', 3),
    ];
    const s = service.summary(entries, water, 7, '2026-12-03');
    expect(s.average).toBe(2);
    expect(s.daysLogged).toBe(3);
    expect(s.daysGoalMet).toBe(2);
    expect(s.successRate).toBe(67);
    expect(s.max).toBe(3);
    expect(s.bestDate).toBe('2026-12-03');
    expect(s.trend).toBe(100);
  });

  it('series renvoie une valeur par jour avec null pour les jours sans saisie', () => {
    const entries = [entry('2026-12-01', 1.5), entry('2026-12-03', 2)];
    const series = service.series(entries, PERIODS[0], '2026-12-03');
    expect(series.values.length).toBe(7);
    expect(series.values.slice(-3)).toEqual([1.5, null, 2]);
  });

  it('correlation détecte un lien positif parfait', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'];
    const a = days.map((d, i) => entry(d, i + 1, 1));
    const b = days.map((d, i) => entry(d, (i + 1) * 2, 2));
    const result = service.correlation(a, b);
    expect(result).not.toBeNull();
    expect(result!.r).toBeCloseTo(1, 5);
    expect(result!.sampleSize).toBe(5);
  });

  it('toPercentOfGoal convertit les valeurs en % de l\'objectif', () => {
    expect(service.toPercentOfGoal([1, 2, null, 3], 2)).toEqual([50, 100, null, 150]);
  });

  it('series regroupe par semaine en faisant la moyenne des jours saisis', () => {
    // 30/11/2026 est un lundi : semaine du 30/11 au 06/12
    const entries = [entry('2026-11-30', 1), entry('2026-12-01', 3)];
    const series = service.series(entries, { days: 14, groupBy: 'week' }, '2026-12-03');
    expect(series.values[series.values.length - 1]).toBe(2);
  });

  it('correlation renvoie null avec trop peu de jours communs', () => {
    expect(service.correlation([entry('2026-12-01', 1)], [entry('2026-12-01', 2, 2)])).toBeNull();
  });
});
