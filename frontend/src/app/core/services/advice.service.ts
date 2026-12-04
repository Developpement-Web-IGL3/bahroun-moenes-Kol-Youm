import { Injectable, inject } from '@angular/core';
import { Entry, Tracker } from '../models/models';
import { Advice } from '../models/stats.models';
import { addDays } from '../utils/date.utils';
import { StatsService, WEEKDAYS } from './stats.service';

/** Conseils généraux par catégorie de suivi. */
const CATEGORY_TIPS: Record<string, string[]> = {
  WATER: [
    'Gardez une gourde à portée de main : on boit plus quand l\'eau est visible.',
    'Un verre d\'eau au réveil et à chaque repas, c\'est déjà une bonne partie de l\'objectif.',
    'Les jours chauds ou de sport, pensez à boire un peu plus que d\'habitude.',
  ],
  SLEEP: [
    'Se coucher et se lever à heures régulières aide à mieux dormir, même le week-end.',
    'Éviter les écrans 30 minutes avant de dormir facilite l\'endormissement.',
    'Une chambre fraîche, sombre et calme favorise un sommeil plus réparateur.',
  ],
  STUDY: [
    'Travaillez par blocs de 25 à 50 minutes avec de courtes pauses (méthode Pomodoro).',
    'Commencez par la matière la plus difficile, quand votre concentration est au maximum.',
    'Réviser un peu chaque jour est plus efficace qu\'une longue session la veille.',
  ],
  CALORIES: [
    'Des repas réguliers et variés aident à garder une énergie stable dans la journée.',
    'Les besoins varient selon l\'âge et l\'activité : un professionnel de santé peut aider à fixer un objectif adapté.',
  ],
  STEPS: [
    'Prendre les escaliers ou descendre un arrêt plus tôt ajoute facilement 1 000 pas.',
    'Une marche de 15 minutes après le repas fait du bien à la digestion et au moral.',
  ],
  SPORT: [
    'Mieux vaut 20 minutes régulières qu\'une longue séance de temps en temps.',
    'Planifiez vos séances dans votre agenda comme un rendez-vous.',
  ],
  READING: [
    'Gardez un livre sur vous : quelques pages dans les transports, ça compte !',
    'Lire avant de dormir remplace avantageusement le téléphone.',
  ],
  MEDITATION: [
    'Même 3 minutes de respiration lente suffisent à faire une pause.',
    'Associez la méditation à une habitude existante (après le café, avant de dormir).',
  ],
  SCREEN: [
    'Désactivez les notifications non essentielles pour moins consulter votre téléphone.',
    'Laissez le téléphone hors de la chambre pour mieux dormir.',
  ],
  CAFFEINE: [
    'Évitez le café après 15 h pour préserver votre sommeil.',
    'Alternez avec de l\'eau ou une infusion pour rester hydraté.',
  ],
  CUSTOM: [
    'Fixez un objectif réaliste : on peut toujours l\'augmenter ensuite.',
    'Saisir chaque jour à la même heure aide à en faire une habitude.',
  ],
};

/**
 * Génère des conseils personnalisés à partir des statistiques d'un suivi.
 * Les règles sont simples et lisibles : c'est un système de règles, pas de l'IA.
 */
@Injectable({ providedIn: 'root' })
export class AdviceService {
  private readonly stats = inject(StatsService);

  build(tracker: Tracker, entries: Entry[], today: string, max = 4): Advice[] {
    const advices: Advice[] = [];
    const lastWeek = this.stats.summary(entries, tracker, 7, today);
    const streak = this.stats.currentStreak(entries, tracker, today);
    const todayEntry = entries.find((e) => e.date === today);

    if (entries.length === 0) {
      return [
        {
          level: 'info',
          icon: '👋',
          title: 'Bienvenue !',
          message: `Ajoutez votre première saisie pour « ${tracker.name} ». Les statistiques et conseils apparaîtront au fil des jours.`,
        },
      ];
    }

    if (!todayEntry) {
      advices.push({
        level: 'info',
        icon: '📝',
        title: 'Pas encore de saisie aujourd\'hui',
        message: 'Pensez à enregistrer votre valeur du jour pour garder un suivi fidèle.',
      });
    }

    if (streak >= 3) {
      advices.push({
        level: 'success',
        icon: '🔥',
        title: `${streak} jours d'affilée !`,
        message: 'Votre objectif est atteint plusieurs jours de suite. Continuez sur cette lancée.',
      });
    }

    if (lastWeek.successRate !== null && lastWeek.daysLogged >= 3) {
      if (lastWeek.successRate >= 80) {
        advices.push({
          level: 'success',
          icon: '🏆',
          title: 'Excellente semaine',
          message: `Objectif atteint ${lastWeek.daysGoalMet} jours sur ${lastWeek.daysLogged} cette semaine.`,
        });
      } else if (lastWeek.successRate < 40) {
        advices.push({
          level: 'warning',
          icon: '🎯',
          title: 'Objectif difficile à tenir',
          message: `Objectif atteint ${lastWeek.daysGoalMet} jours sur ${lastWeek.daysLogged} cette semaine. ` +
            'Un objectif un peu plus accessible peut aider à reprendre le rythme.',
        });
      }
    }

    if (lastWeek.trend !== null && Math.abs(lastWeek.trend) >= 10) {
      const better = tracker.goalType === 'AT_LEAST' ? lastWeek.trend > 0 : lastWeek.trend < 0;
      advices.push(
        better
          ? {
              level: 'success',
              icon: '📈',
              title: 'En progrès',
              message: `Votre moyenne a évolué de ${signed(lastWeek.trend)} % par rapport à la semaine précédente.`,
            }
          : {
              level: 'warning',
              icon: '📉',
              title: 'Petite baisse de régime',
              message: `Votre moyenne a évolué de ${signed(lastWeek.trend)} % par rapport à la semaine précédente.`,
            }
      );
    }

    const weekday = this.bestWeekday(tracker, entries, today);
    if (weekday) {
      advices.push({ level: 'info', icon: '📅', title: 'Votre meilleur jour', message: weekday });
    }

    advices.push(this.categoryTip(tracker, today));
    return advices.slice(0, max);
  }

  private bestWeekday(tracker: Tracker, entries: Entry[], today: string): string | null {
    const recent = this.stats.inRange(entries, addDays(today, -55), today);
    if (recent.length < 14) {
      return null;
    }
    const averages = this.stats.weekdayAverages(recent);
    let bestIndex = -1;
    averages.forEach((avg, i) => {
      if (avg === null) {
        return;
      }
      const current = averages[bestIndex];
      const better =
        bestIndex === -1 || current === null || (tracker.goalType === 'AT_LEAST' ? avg > current : avg < current);
      if (better) {
        bestIndex = i;
      }
    });
    return bestIndex === -1
      ? null
      : `C'est le ${WEEKDAYS[bestIndex].toLowerCase()} que vos résultats sont les meilleurs (moyenne : ${averages[bestIndex]} ${tracker.unit}).`;
  }

  /** Un conseil de la catégorie, qui change chaque jour. */
  private categoryTip(tracker: Tracker, today: string): Advice {
    const tips = CATEGORY_TIPS[tracker.category] ?? CATEGORY_TIPS['CUSTOM'];
    const dayNumber = Number(today.replace(/-/g, ''));
    return { level: 'info', icon: '💡', title: 'Astuce', message: tips[dayNumber % tips.length] };
  }
}

function signed(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}
