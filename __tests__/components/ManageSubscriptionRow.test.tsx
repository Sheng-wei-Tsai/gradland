import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const push = vi.fn();
const toastError = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('sonner', () => ({ toast: { error: (m: string) => toastError(m) } }));

import ManageSubscriptionRow from '@/components/ManageSubscriptionRow';

const assign = vi.fn();
const respond = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
const click = () => {
  render(<ManageSubscriptionRow />);
  fireEvent.click(screen.getByRole('button'));
};

describe('ManageSubscriptionRow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('location', { ...window.location, assign });
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('opens the Stripe billing portal', async () => {
    respond(200, { url: 'https://billing.stripe.com/p/session/x' });
    click();
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://billing.stripe.com/p/session/x'));
    expect(fetch).toHaveBeenCalledWith('/api/stripe/portal', { method: 'POST' });
  });

  it('sends members without a Stripe customer to pricing', async () => {
    respond(404, { error: 'No active subscription found' });
    click();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/pricing'));
  });

  it('shows an error and can be retried when the portal fails', async () => {
    respond(500, {});
    click();
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(false);
    expect(assign).not.toHaveBeenCalled();
  });
});
