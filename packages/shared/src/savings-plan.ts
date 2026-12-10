import { z } from 'zod';

export const savingsCellNumber = z.number().int().min(1).max(100);
export const savingsPlanInput = z.object({ number: savingsCellNumber }).strict();
export const savingsPlanCell = z.object({
  number: savingsCellNumber,
  amountCents: z.string().regex(/^[1-9]\d*$/),
  date: z.iso.date(),
});
export const savingsPlanOutput = z.object({
  cells: z.array(savingsPlanCell),
  savedCents: z.string().regex(/^\d+$/),
  remainingCents: z.string().regex(/^\d+$/),
  targetCents: z.literal('505000'),
});
export type SavingsPlan = z.infer<typeof savingsPlanOutput>;
export const SAVINGS_PLAN_NUMBERS = Array.from({ length: 100 }, (_, index) => index + 1);
export const savingsCellCents = (number: number): string =>
  (BigInt(savingsCellNumber.parse(number)) * 100n).toString();

export function summarizeSavingsPlan(cells: SavingsPlan['cells']): SavingsPlan {
  const saved = cells.reduce((total, cell) => total + BigInt(savingsCellCents(cell.number)), 0n);
  return {
    cells,
    savedCents: saved.toString(),
    remainingCents: (505000n - saved).toString(),
    targetCents: '505000',
  };
}
