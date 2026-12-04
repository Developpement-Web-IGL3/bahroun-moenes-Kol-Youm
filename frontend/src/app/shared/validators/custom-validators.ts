import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { todayIso } from '../../core/utils/date.utils';

/**
 * Validateurs personnalisés des formulaires réactifs.
 */

/** Mot de passe : 8 caractères minimum avec au moins une lettre et un chiffre. */
export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: string = control.value ?? '';
    if (!value) {
      return null; // "required" s'en occupe
    }
    const missing = {
      length: value.length < 8,
      letter: !/[A-Za-zÀ-ÿ]/.test(value),
      digit: !/\d/.test(value),
    };
    return missing.length || missing.letter || missing.digit ? { weakPassword: missing } : null;
  };
}

/** Validateur de groupe : les deux champs doivent être identiques. */
export function matchFieldsValidator(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(field)?.value;
    const b = group.get(confirmField)?.value;
    return a && b && a !== b ? { fieldsMismatch: true } : null;
  };
}

/** Une date (AAAA-MM-JJ) ne peut pas être dans le futur. */
export function notInFutureValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: string | null = control.value;
    return value && value > todayIso() ? { futureDate: true } : null;
  };
}

/** Valeurs maximales réalistes selon l'unité (une journée fait 24 h !). */
const MAX_BY_UNIT: Record<string, number> = {
  h: 24,
  heures: 24,
  min: 1440,
  minutes: 1440,
  l: 15,
  litres: 15,
};

export function maxForUnit(unit: string | null | undefined): number | null {
  return MAX_BY_UNIT[(unit ?? '').trim().toLowerCase()] ?? null;
}

/**
 * Validateur de groupe pour le formulaire de suivi :
 * - l'objectif doit rester réaliste pour l'unité choisie (ex. 30 h de sommeil refusé) ;
 * - l'incrément d'ajout rapide ne peut pas dépasser l'objectif.
 */
export function goalConsistencyValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const unit = group.get('unit')?.value as string;
    const goal = Number(group.get('dailyGoal')?.value);
    const step = Number(group.get('step')?.value);
    const errors: ValidationErrors = {};

    const max = maxForUnit(unit);
    if (max !== null && goal > max) {
      errors['goalTooHigh'] = { max, unit };
    }
    if (goal > 0 && step > goal) {
      errors['stepTooLarge'] = true;
    }
    return Object.keys(errors).length ? errors : null;
  };
}
