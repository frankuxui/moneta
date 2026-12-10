import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { summarizeSavingsPlan } from '@moneta/shared';
import SavingsPlanPage from './savings-plan';

afterEach(() => vi.unstubAllGlobals());
function setup(fail = false) {
  let plan = summarizeSavingsPlan([]);
  const fetch = vi.fn(async (_url: string, options?: RequestInit) => {
    if (options?.method === 'POST') {
      if (fail)
        return new Response(JSON.stringify({ message: 'No se pudo guardar' }), { status: 500 });
      const { number } = JSON.parse(String(options.body)) as { number: number };
      plan = summarizeSavingsPlan([
        { number, amountCents: (BigInt(number) * 100n).toString(), date: '2026-12-10' },
      ]);
    }
    return new Response(JSON.stringify(plan));
  });
  vi.stubGlobal('fetch', fetch);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SavingsPlanPage />
    </QueryClientProvider>,
  );
  return { fetch, user: userEvent.setup() };
}
describe('tablero de ahorro', () => {
  it('cancela sin registrar y bloquea solo después de confirmar el importe', async () => {
    const { user, fetch } = setup();
    await user.click(await screen.findByRole('button', { name: 'Guardar 55 euros' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('55,00');
    await user.click(screen.getByRole('button', { name: 'Todavía no' }));
    expect(fetch).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Guardar 55 euros' }));
    await user.click(screen.getByRole('button', { name: /Sí, he guardado/ }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '55 euros, guardados' })).toBeDisabled(),
    );
    expect(screen.getByRole('button', { name: 'Guardar 3 euros' })).toBeEnabled();
    expect(fetch).toHaveBeenCalledWith(
      '/api/v1/savings-plan/confirm',
      expect.objectContaining({ body: '{"number":55}' }),
    );
  });
  it('mantiene la casilla disponible y muestra el error si falla la persistencia', async () => {
    const { user } = setup(true);
    await user.click(await screen.findByRole('button', { name: 'Guardar 3 euros' }));
    await user.click(screen.getByRole('button', { name: /Sí, he guardado/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar');
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Todavía no' }));
    expect(screen.getByRole('button', { name: 'Guardar 3 euros' })).toBeEnabled();
  });
});
