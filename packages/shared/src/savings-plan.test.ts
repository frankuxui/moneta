import { describe, expect, it } from 'vitest';
import {
  SAVINGS_PLAN_NUMBERS,
  savingsCellCents,
  savingsPlanInput,
  summarizeSavingsPlan,
} from './savings-plan.js';

describe('reto de ahorro', () => {
  it('suma 5.050 euros exactos y completa el tablero', () => {
    const cells = SAVINGS_PLAN_NUMBERS.map((number) => ({
      number,
      amountCents: savingsCellCents(number),
      date: '2026-12-10',
    }));
    expect(summarizeSavingsPlan(cells)).toMatchObject({
      savedCents: '505000',
      remainingCents: '0',
    });
    expect(savingsCellCents(55)).toBe('5500');
    expect(savingsCellCents(3)).toBe('300');
  });
  it('calcula el inicio y las aportaciones parciales', () => {
    expect(summarizeSavingsPlan([]).remainingCents).toBe('505000');
    expect(
      summarizeSavingsPlan([{ number: 55, amountCents: '5500', date: '2026-12-10' }])
        .remainingCents,
    ).toBe('499500');
  });
  it.each([0, 101, -1, 1.5, '55', null])('rechaza la casilla inválida %s', (number) => {
    expect(savingsPlanInput.safeParse({ number }).success).toBe(false);
  });
  it('no permite enviar un importe manipulado', () => {
    expect(savingsPlanInput.safeParse({ number: 55, amountCents: '1' }).success).toBe(false);
  });
});
