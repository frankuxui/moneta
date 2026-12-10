import { asc } from 'drizzle-orm';
import { savingsCellCents, summarizeSavingsPlan, todayMadrid } from '@moneta/shared';
import { db } from '../../db/index.js';
import { savingsPlanCells } from '../../db/schema.js';

export async function getSavingsPlan() {
  const rows = await db.select().from(savingsPlanCells).orderBy(asc(savingsPlanCells.number));
  return summarizeSavingsPlan(
    rows.map((row) => ({
      number: row.number,
      amountCents: row.amountCents.toString(),
      date: row.date,
    })),
  );
}

export async function confirmSavingsCell(number: number) {
  // The primary key makes retries and concurrent confirmations safe without overwriting the date.
  await db
    .insert(savingsPlanCells)
    .values({ number, amountCents: BigInt(savingsCellCents(number)), date: todayMadrid() })
    .onConflictDoNothing();
  return getSavingsPlan();
}
