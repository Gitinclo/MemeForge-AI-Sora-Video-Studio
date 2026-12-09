import { auth } from './firebase';

export interface ServerCreditBalance {
  mode: 'verified' | 'guest';
  plan: 'free' | 'starter' | 'pro';
  creditsRemaining: number;
  creditsUsed: number;
  billingConfigured: boolean;
}

export const CREDITS_UPDATED_EVENT = 'memeforge:credits-updated';

/**
 * Wrapper around fetch() that automatically attaches the signed-in Firebase user's
 * ID token as an Authorization Bearer header (unless already provided by the caller)
 * and broadcasts server-reported credit balance updates from response headers.
 */
export async function studioApiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);

  if (!headers.has('Authorization') && auth.currentUser) {
    try {
      const idToken = await auth.currentUser.getIdToken();
      if (idToken) {
        headers.set('Authorization', `Bearer ${idToken}`);
      }
    } catch {
      // Proceed in guest preview mode if token retrieval temporarily fails
    }
  }

  const response = await fetch(input, {
    ...init,
    headers,
  });

  const remainingHeader = response.headers.get('X-Studio-Credits-Remaining');
  if (remainingHeader !== null && typeof window !== 'undefined') {
    const parsed = Number.parseInt(remainingHeader, 10);
    if (Number.isFinite(parsed)) {
      window.dispatchEvent(
        new CustomEvent(CREDITS_UPDATED_EVENT, {
          detail: {
            creditsRemaining: parsed,
            mode: response.headers.get('X-Studio-Auth-Mode') === 'verified' ? 'verified' : 'guest',
          },
        })
      );
    }
  }

  return response;
}

export async function fetchServerCreditBalance(): Promise<ServerCreditBalance | null> {
  try {
    const res = await studioApiFetch('/api/account/credits', { method: 'GET' });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ServerCreditBalance>;
    if (typeof data.creditsRemaining !== 'number') return null;
    return {
      mode: data.mode === 'verified' ? 'verified' : 'guest',
      plan: data.plan === 'pro' || data.plan === 'starter' ? data.plan : 'free',
      creditsRemaining: data.creditsRemaining,
      creditsUsed: typeof data.creditsUsed === 'number' ? data.creditsUsed : 0,
      billingConfigured: Boolean(data.billingConfigured),
    };
  } catch {
    return null;
  }
}
