import { Pipe, PipeTransform } from '@angular/core';
import { addDays, parseIsoDate, todayIso } from '../../core/utils/date.utils';

const full = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const withYear = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * Pipe personnalisé : affiche une date ISO de façon naturelle.
 *   aujourd'hui -> "Aujourd'hui", veille -> "Hier", sinon "lundi 1 décembre".
 */
@Pipe({ name: 'relativeDate', standalone: true })
export class RelativeDatePipe implements PipeTransform {
  transform(iso: string | null | undefined, today: string = todayIso()): string {
    if (!iso) {
      return '—';
    }
    if (iso === today) {
      return 'Aujourd\'hui';
    }
    if (iso === addDays(today, -1)) {
      return 'Hier';
    }
    const date = parseIsoDate(iso);
    const label = iso.slice(0, 4) === today.slice(0, 4) ? full.format(date) : withYear.format(date);
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
}
