import { Router, Request, Response, RequestHandler } from 'express';
import type { AuthenticatedStudioRequest } from '../firebaseAuthMiddleware';
import { StudioCreditLedger, verifyBillingWebhookSignature } from '../creditLedger';

export interface BillingRouterDeps {
  authMiddleware: RequestHandler;
  creditLedger: StudioCreditLedger;
}

export interface RawBodyRequest extends Request {
  rawBody?: string;
}

export function createBillingRouter(deps: BillingRouterDeps): Router {
  const { authMiddleware, creditLedger } = deps;
  const router = Router();

  // Returns server-authoritative credit balance for the signed-in user or preview guest
  router.get('/api/account/credits', authMiddleware, (req: Request, res: Response) => {
    const snapshot = creditLedger.getBalance(req as AuthenticatedStudioRequest);
    return res.json({
      success: true,
      ...snapshot,
    });
  });

  // Payment gateway webhook endpoint (Stripe / Razorpay / Lemon Squeezy HMAC-SHA256 verified)
  router.post('/api/billing/webhook', (req: Request, res: Response) => {
    const secret = process.env.BILLING_WEBHOOK_SECRET || '';
    if (!secret) {
      return res.status(503).json({
        error: 'Billing webhook is not configured on this server. Set BILLING_WEBHOOK_SECRET to enable live credit top-ups.',
        code: 'BILLING_NOT_CONFIGURED',
      });
    }

    const rawBodyReq = req as RawBodyRequest;
    const rawBody =
      typeof rawBodyReq.rawBody === 'string' ? rawBodyReq.rawBody : JSON.stringify(req.body ?? {});
    const signature =
      (typeof req.headers['x-billing-signature'] === 'string' && req.headers['x-billing-signature']) ||
      (typeof req.headers['x-webhook-signature'] === 'string' && req.headers['x-webhook-signature']) ||
      undefined;

    if (!verifyBillingWebhookSignature(rawBody, signature, secret)) {
      return res.status(401).json({
        error: 'Invalid billing webhook signature.',
        code: 'INVALID_WEBHOOK_SIGNATURE',
      });
    }

    const { uid, creditsToAdd, plan, eventId } = req.body as {
      uid?: unknown;
      creditsToAdd?: unknown;
      plan?: unknown;
      eventId?: unknown;
    };

    if (typeof uid !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
      return res.status(400).json({ error: 'Valid user uid is required.' });
    }

    const parsedCredits = Number(creditsToAdd);
    if (!Number.isFinite(parsedCredits) || parsedCredits <= 0 || parsedCredits > 100_000) {
      return res.status(400).json({ error: 'creditsToAdd must be a positive number up to 100,000.' });
    }

    let safeEventId: string | undefined;
    if (eventId !== undefined && eventId !== null && eventId !== '') {
      if (typeof eventId !== 'string' || !/^[a-zA-Z0-9_.:-]{1,128}$/.test(eventId)) {
        return res.status(400).json({ error: 'eventId must be 1-128 safe identifier characters.' });
      }
      safeEventId = eventId;
    }

    const validPlan =
      plan === 'starter' || plan === 'pro' || plan === 'free' ? plan : undefined;

    const { duplicate, entry } = creditLedger.grantCreditsForWebhookEvent(
      uid,
      parsedCredits,
      validPlan,
      safeEventId
    );
    return res.json({
      success: true,
      duplicate,
      uid,
      plan: entry.plan,
      creditsRemaining: entry.creditsRemaining,
    });
  });

  return router;
}
