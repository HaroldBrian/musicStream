import { shuffle } from './shuffle';

describe('shuffle', () => {
  it('garde tous les éléments sans modifier la liste reçue', () => {
    const items = [1, 2, 3, 4, 5];
    expect(shuffle(items).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });
});
