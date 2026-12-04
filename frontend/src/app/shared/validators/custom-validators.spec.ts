import { FormControl, FormGroup } from '@angular/forms';
import { addDays, todayIso } from '../../core/utils/date.utils';
import {
  goalConsistencyValidator,
  matchFieldsValidator,
  notInFutureValidator,
  strongPasswordValidator,
} from './custom-validators';

describe('Validateurs personnalisés', () => {
  it('strongPasswordValidator exige 8 caractères, une lettre et un chiffre', () => {
    const validator = strongPasswordValidator();
    expect(validator(new FormControl('abc'))).toEqual({ weakPassword: { length: true, letter: false, digit: true } });
    expect(validator(new FormControl('motdepasse'))?.['weakPassword'].digit).toBeTrue();
    expect(validator(new FormControl('MotDePasse1'))).toBeNull();
  });

  it('matchFieldsValidator détecte deux mots de passe différents', () => {
    const group = new FormGroup(
      { password: new FormControl('Abcdefg1'), confirm: new FormControl('Abcdefg2') },
      { validators: matchFieldsValidator('password', 'confirm') }
    );
    expect(group.hasError('fieldsMismatch')).toBeTrue();
    group.controls.confirm.setValue('Abcdefg1');
    expect(group.hasError('fieldsMismatch')).toBeFalse();
  });

  it('notInFutureValidator refuse une date future', () => {
    const validator = notInFutureValidator();
    expect(validator(new FormControl(todayIso()))).toBeNull();
    expect(validator(new FormControl(addDays(todayIso(), 1)))).toEqual({ futureDate: true });
  });

  it('goalConsistencyValidator refuse un objectif irréaliste et un pas trop grand', () => {
    const group = new FormGroup(
      { unit: new FormControl('h'), dailyGoal: new FormControl(30), step: new FormControl(1) },
      { validators: goalConsistencyValidator() }
    );
    expect(group.errors?.['goalTooHigh']).toEqual({ max: 24, unit: 'h' });

    group.patchValue({ dailyGoal: 2, step: 5 });
    expect(group.errors?.['goalTooHigh']).toBeUndefined();
    expect(group.errors?.['stepTooLarge']).toBeTrue();

    group.patchValue({ step: 0.5 });
    expect(group.errors).toBeNull();
  });
});
