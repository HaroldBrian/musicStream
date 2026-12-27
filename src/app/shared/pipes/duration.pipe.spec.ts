import { DurationPipe } from './duration.pipe';

describe('DurationPipe', () => {
  const pipe = new DurationPipe();

  it('affiche minutes et secondes', () => {
    expect(pipe.transform(185)).toBe('3:05');
    expect(pipe.transform(NaN)).toBe('0:00');
    expect(pipe.transform(undefined)).toBe('0:00');
  });

  it('affiche heures et minutes au format long', () => {
    expect(pipe.transform(4320, 'long')).toBe('1h 12min');
    expect(pipe.transform(600, 'long')).toBe('10min');
  });
});
