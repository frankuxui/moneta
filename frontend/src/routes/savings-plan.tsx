import { useState } from 'react';
import { Check, Flag, LockKeyhole, PiggyBank, Sparkles, Target, Trophy } from 'lucide-react';
import {
  formatMoney,
  SAVINGS_PLAN_NUMBERS,
  savingsCellCents,
  type SavingsPlan,
} from '@moneta/shared';
import { useApi, useSave } from '@/services/api';
import { cn } from '@/lib/utils';
import { ErrorState, Loading, PageHeader } from '@/components/common';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

function SavingsCell({ number, saved }: { number: number; saved: boolean }) {
  const [open, setOpen] = useState(false);
  const save = useSave<SavingsPlan>(
    '/savings-plan/confirm',
    'POST',
    '¡Una casilla más! Tu ahorro está guardado.',
  );
  const amount = formatMoney(savingsCellCents(number));
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!save.isPending) {
          setOpen(value);
          save.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          disabled={saved}
          aria-label={saved ? `${number} euros, guardados` : `Guardar ${number} euros`}
          className={cn(
            'group relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border border-border bg-background px-1 py-2 text-foreground tabular-nums outline-none transition duration-150 motion-reduce:transition-none focus-visible:ring-3 focus-visible:ring-ring hover:-translate-y-0.5 hover:border-primary/60 hover:bg-secondary hover:shadow-sm @2xl/board:min-h-17',
            saved &&
              'border-highlight bg-highlight text-highlight-foreground hover:translate-y-0 hover:border-highlight hover:bg-highlight hover:shadow-none',
          )}
        >
          {saved && <Check aria-hidden="true" className="absolute top-1 right-1 size-3" />}
          <span
            className={cn(
              'font-heading text-lg font-semibold @2xl/board:text-xl',
              saved && 'line-through decoration-highlight-foreground/60',
            )}
          >
            {number}
          </span>
          <span
            className={cn(
              'text-micro tracking-wide text-muted-foreground',
              saved && 'text-highlight-foreground/80',
            )}
          >
            {saved ? 'LISTO' : 'EUR'}
          </span>
        </button>
      </DialogTrigger>
      <DialogContent showCloseButton={!save.isPending}>
        <DialogHeader>
          <div className="mb-3 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
            <PiggyBank aria-hidden="true" className="size-7" />
          </div>
          <DialogTitle>¿Has apartado {amount}?</DialogTitle>
          <DialogDescription className="leading-relaxed">
            Confirma solo cuando hayas guardado ese dinero. La casilla {number} quedará sellada y se
            sumará a tu reto. Este registro no realiza ninguna transferencia ni añade movimientos al
            historial de Ahorros.
          </DialogDescription>
        </DialogHeader>
        {save.error && (
          <p role="alert" className="text-sm text-destructive">
            {save.error.message}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={save.isPending} onClick={() => setOpen(false)}>
            Todavía no
          </Button>
          <Button
            disabled={save.isPending}
            onClick={() => save.mutate({ number }, { onSuccess: () => setOpen(false) })}
          >
            {save.isPending ? 'Guardando…' : `Sí, he guardado ${amount}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function SavingsPlanPage() {
  const plan = useApi<SavingsPlan>('/savings-plan');
  if (plan.isPending) return <Loading />;
  if (plan.isError) return <ErrorState error={plan.error} retry={() => void plan.refetch()} />;
  const { cells, savedCents, remainingCents, targetCents } = plan.data;
  const completed = new Set(cells.map((cell) => cell.number));
  const percent = Number((BigInt(savedCents) * 100n) / BigInt(targetCents));
  const finished = cells.length === 100;
  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="PEQUEÑOS PASOS, GRANDES METAS"
        title="Plan de ahorro"
        description="Tu próximo gran objetivo empieza con una casilla."
      />
      <section
        aria-label="Progreso del reto"
        className="relative overflow-hidden rounded-2xl bg-highlight p-6 text-highlight-foreground @3xl/main:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-10 size-64 rounded-full border-40 border-highlight-muted/5"
        />
        <div className="relative grid gap-8 @3xl/main:grid-cols-2 @3xl/main:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-highlight-muted/25 px-3 py-1 text-xs text-highlight-muted">
              <Sparkles aria-hidden="true" className="size-3.5" /> EL RETO DE LOS 100
            </span>
            <h2 className="mt-5 max-w-sm font-heading text-3xl leading-tight font-medium tracking-tight">
              {finished
                ? 'Cien casillas. Una gran conquista.'
                : 'Casilla a casilla, más cerca de tu meta.'}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-highlight-muted">
              Elige un número, aparta esa cantidad en euros y márcalo. Sin plazos, a tu ritmo.
            </p>
          </div>
          <div className="rounded-xl border border-highlight-muted/20 bg-highlight-foreground/5 p-5 @3xl/main:p-6">
            <div className="flex items-center justify-between gap-3 text-xs text-highlight-muted">
              <span>YA HAS GUARDADO</span>
              <Target aria-hidden="true" className="size-4" />
            </div>
            <p
              aria-live="polite"
              className="mt-3 font-heading text-4xl font-semibold tracking-tight tabular-nums"
            >
              {formatMoney(savedCents)}
            </p>
            <p className="mt-2 text-xs text-highlight-muted">
              de {formatMoney(targetCents)} · tu objetivo final
            </p>
            <svg
              role="progressbar"
              aria-label="Objetivo de ahorro"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              viewBox="0 0 100 2"
              className="mt-6 h-2 w-full overflow-hidden rounded-full text-highlight-muted"
            >
              <rect width="100" height="2" fill="currentColor" opacity="0.2" />
              <rect
                width={Number((BigInt(savedCents) * 10000n) / BigInt(targetCents)) / 100}
                height="2"
                fill="currentColor"
              />
            </svg>
            <div className="mt-2 flex justify-between text-xs text-highlight-muted">
              <span>
                {finished ? '¡Objetivo conseguido!' : `${formatMoney(remainingCents)} para llegar`}
              </span>
              <span>{percent}%</span>
            </div>
          </div>
        </div>
      </section>
      <div className="grid items-start gap-6 @5xl/main:grid-cols-[minmax(0,1fr)_16rem]">
        <section
          aria-labelledby="board-title"
          className="@container/board rounded-2xl border border-border bg-card p-4 shadow-card @2xl/main:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="board-title" className="font-heading text-xl font-semibold">
                Tu tablero de ahorro
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Cada número es una pequeña victoria.
              </p>
            </div>
            <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
              {cells.length} / 100 completadas
            </span>
          </div>
          <div className="mb-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-input bg-background" />
              Por guardar
            </span>
            <span className="flex items-center gap-1.5">
              <span className="grid size-3 place-items-center rounded-sm bg-highlight text-highlight-foreground">
                <Check className="size-2.5" aria-hidden="true" />
              </span>
              Guardado y sellado
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 @2xl/board:grid-cols-10 @2xl/board:gap-2.5">
            {SAVINGS_PLAN_NUMBERS.map((number) => (
              <SavingsCell key={number} number={number} saved={completed.has(number)} />
            ))}
          </div>
          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <LockKeyhole aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            Las casillas confirmadas quedan bloqueadas. Tu progreso se guarda aunque cierres Moneta.
          </p>
        </section>
        <aside className="grid gap-5 @xl/main:grid-cols-2 @5xl/main:grid-cols-1">
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-5 flex items-center gap-2">
              <Flag aria-hidden="true" className="size-4 text-primary" />
              <h2 className="font-heading text-base font-semibold">El camino a tu meta</h2>
            </div>
            <ol className="space-y-5">
              {[25, 50, 75, 100].map((milestone) => (
                <li key={milestone} className="flex items-center gap-3">
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground',
                      cells.length >= milestone && 'border-primary/25 bg-secondary text-primary',
                    )}
                  >
                    {cells.length >= milestone ? (
                      <Check aria-hidden="true" className="size-4" />
                    ) : milestone === 100 ? (
                      <Trophy aria-hidden="true" className="size-4" />
                    ) : (
                      <span className="text-xs tabular-nums">{milestone}</span>
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      {
                        [
                          'Primer impulso',
                          'A mitad del camino',
                          'Ya casi lo tienes',
                          'Reto completado',
                        ][milestone / 25 - 1]
                      }
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {milestone} casillas guardadas
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section className="rounded-2xl border border-primary/15 bg-secondary p-5 text-secondary-foreground">
            <PiggyBank aria-hidden="true" className="mb-4 size-7" />
            <h2 className="font-heading text-lg font-semibold">Hoy también cuenta</h2>
            <p className="mt-2 text-sm leading-relaxed">
              No hace falta empezar por el número más alto. Elige la cantidad que te venga bien hoy.
            </p>
            <div className="mt-5 border-t border-primary/15 pt-4 text-xs leading-relaxed">
              Este reto tiene su propio registro, separado del historial de Ahorros y de tus gastos
              e ingresos.
            </div>
          </section>
        </aside>
      </div>
      {finished && (
        <div
          role="status"
          className="flex items-center gap-4 rounded-2xl border border-primary/25 bg-secondary p-6 text-primary"
        >
          <Trophy aria-hidden="true" className="size-9 shrink-0" />
          <div>
            <h2 className="font-heading text-xl font-semibold">¡Lo has conseguido!</h2>
            <p className="mt-1 text-sm">
              Has completado las 100 casillas y guardado {formatMoney(targetCents)}. Celebra tu
              constancia.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
