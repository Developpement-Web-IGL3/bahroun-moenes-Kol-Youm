import { Pipe, PipeTransform } from '@angular/core';

const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

/**
 * Pipe personnalisé : affiche une valeur avec son unité, de façon lisible.
 *   {{ 7.5 | unitValue:'h' }}      -> "7 h 30"
 *   {{ 80 | unitValue:'min' }}     -> "1 h 20"
 *   {{ 1.75 | unitValue:'L' }}     -> "1,75 L"
 *   {{ 8000 | unitValue:'pas' }}   -> "8 000 pas"
 */
@Pipe({ name: 'unitValue', standalone: true })
export class UnitValuePipe implements PipeTransform {
  transform(value: number | null | undefined, unit = ''): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return '—';
    }
    const u = unit.trim().toLowerCase();

    if (u === 'h' || u === 'heures') {
      return value === 0 ? '0 h' : formatDuration(Math.round(value * 60));
    }
    if (u === 'min' || u === 'minutes') {
      return value >= 60 ? formatDuration(Math.round(value)) : `${number.format(value)} min`;
    }
    // Espace insécable fine remplacée par une espace classique pour un rendu homogène
    return `${number.format(value).replace(/ /g, ' ')}${unit ? ' ' + unit : ''}`;
  }
}

function formatDuration(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) {
    return `${m} min`;
  }
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`;
}
