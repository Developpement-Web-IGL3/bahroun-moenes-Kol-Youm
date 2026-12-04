import { UnitValuePipe } from './unit-value.pipe';

describe('UnitValuePipe', () => {
  const pipe = new UnitValuePipe();

  it('formate les heures en "h min"', () => {
    expect(pipe.transform(7.5, 'h')).toBe('7 h 30');
    expect(pipe.transform(8, 'h')).toBe('8 h');
    expect(pipe.transform(0.25, 'h')).toBe('15 min');
  });

  it('convertit les minutes au-delà de 60', () => {
    expect(pipe.transform(45, 'min')).toBe('45 min');
    expect(pipe.transform(80, 'min')).toBe('1 h 20');
  });

  it('utilise le format français pour les autres unités', () => {
    expect(pipe.transform(1.75, 'L')).toBe('1,75 L');
    expect(pipe.transform(8000, 'pas')).toBe('8 000 pas');
  });

  it('affiche un tiret pour une valeur absente', () => {
    expect(pipe.transform(null, 'L')).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
