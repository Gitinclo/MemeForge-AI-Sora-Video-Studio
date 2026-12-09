import crypto from 'node:crypto';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { AuthenticatedStudioRequest } from './firebaseAuthMiddleware';

export interface CreditLedgerOptions {
  guestTrialCredits?: number;
  userStarterCredits?: number;
  maxTrackedAccounts?: number;
}

export interface CreditBalanceSnapshot {
  accountKey: string;
  mode: 'verified' | 'guest';
  plan: 'free' | 'starter' | 'pro';
  creditsRemaining: number;
  creditsUsed: number;
  billingConfigured: boolean;
}

interface LedgerEntry {
  plan: 'free' | 'starter' | 'pro';
  creditsRemaining: number;
  creditsUsed: number;
  updatedAt: number;
}

/**
 * Server-authoritative credit ledger protecting AI generation endpoints against
 * unbounded API cost drain. Supports verified billing webhook top-ups.
 */
export class StudioCreditLedger {
  private readonly entries = new Map<string, LedgerEntry>();
  private readonly processedWebhookEvents = new Set<string>();
  private readonly guestTrialCredits: number;
  private readonly userStarterCredits: number;
  private readonly maxTrackedAccounts: number;
  private readonly maxTrackedWebhookEvents = 5000;

  constructor(options: CreditLedgerOptions = {}) {
    this.guestTrialCredits = Math.max(1, options.guestTrialCredits ?? 15);
    this.userStarterCredits = Math.max(1, options.userStarterCredits ?? 60);
    this.maxTrackedAccounts = Math.max(100, options.maxTrackedAccounts ?? 5000);
  }

  resolveAccountKey(req: AuthenticatedStudioRequest): { key: string; mode: 'verified' | 'guest' } {
    if (req.studioAuth?.authenticated && req.studioAuth.uid) {
      return { key: `user:${req.studioAuth.uid}`, mode: 'verified' };
    }
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    return { key: `guest:${ip}`, mode: 'guest' };
  }

  private getOrCreateEntry(key: string, mode: 'verified' | 'guest'): LedgerEntry {
    const existing = this.entries.get(key);
    if (existing) {
      return existing;
    }

    if (this.entries.size >= this.maxTrackedAccounts) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey) this.entries.delete(oldestKey);
    }

    const created: LedgerEntry = {
      plan: 'free',
      creditsRemaining: mode === 'verified' ? this.userStarterCredits : this.guestTrialCredits,
      creditsUsed: 0,
      updatedAt: Date.now(),
    };
    this.entries.set(key, created);
    return created;
  }

  getBalance(req: AuthenticatedStudioRequest): CreditBalanceSnapshot {
    const { key, mode } = this.resolveAccountKey(req);
    const entry = this.getOrCreateEntry(key, mode);
    return {
      accountKey: mode === 'verified' ? key : 'guest-preview',
      mode,
      plan: entry.plan,
      creditsRemaining: entry.creditsRemaining,
      creditsUsed: entry.creditsUsed,
      billingConfigured: Boolean(process.env.BILLING_WEBHOOK_SECRET),
    };
  }

  consume(
    req: AuthenticatedStudioRequest,
    cost: number
  ): { allowed: boolean; creditsRemaining: number; mode: 'verified' | 'guest' } {
    const safeCost = Math.max(1, Math.trunc(cost));
    const { key, mode } = this.resolveAccountKey(req);
    const entry = this.getOrCreateEntry(key, mode);

    if (entry.creditsRemaining < safeCost) {
      return { allowed: false, creditsRemaining: entry.creditsRemaining, mode };
    }

    entry.creditsRemaining -= safeCost;
    entry.creditsUsed += safeCost;
    entry.updatedAt = Date.now();
    return { allowed: true, creditsRemaining: entry.creditsRemaining, mode };
  }

  refund(req: AuthenticatedStudioRequest, cost: number): number {
    const safeCost = Math.max(1, Math.trunc(cost));
    const { key, mode } = this.resolveAccountKey(req);
    const entry = this.getOrCreateEntry(key, mode);
    entry.creditsRemaining += safeCost;
    entry.creditsUsed = Math.max(0, entry.creditsUsed - safeCost);
    entry.updatedAt = Date.now();
    return entry.creditsRemaining;
  }

  grantCreditsToUser(
    uid: string,
    creditsToAdd: number,
    plan?: 'free' | 'starter' | 'pro'
  ): LedgerEntry {
    const key = `user:${uid}`;
    const entry = this.getOrCreateEntry(key, 'verified');
    entry.creditsRemaining += Math.max(0, Math.trunc(creditsToAdd));
    if (plan) {
      entry.plan = plan;
    }
    entry.updatedAt = Date.now();
    return entry;
  }

  grantCreditsForWebhookEvent(
    uid: string,
    creditsToAdd: number,
    plan?: 'free' | 'starter' | 'pro',
    eventId?: string
  ): { duplicate: boolean; entry: LedgerEntry } {
    const key = `user:${uid}`;
    if (eventId) {
      if (this.processedWebhookEvents.has(eventId)) {
        return { duplicate: true, entry: this.getOrCreateEntry(key, 'verified') };
      }
      if (this.processedWebhookEvents.size >= this.maxTrackedWebhookEvents) {
        const oldestEvent = this.processedWebhookEvents.values().next().value;
        if (oldestEvent) this.processedWebhookEvents.delete(oldestEvent);
      }
      this.processedWebhookEvents.add(eventId);
    }

    return {
      duplicate: false,
      entry: this.grantCreditsToUser(uid, creditsToAdd, plan),
    };
  }

  middleware(cost: number): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
      const authReq = req as AuthenticatedStudioRequest;
      const result = this.consume(authReq, cost);
      res.setHeader('X-Studio-Credits-Remaining', String(result.creditsRemaining));

      if (!result.allowed) {
        res.status(402).json({
          error:
            result.mode === 'guest'
              ? 'Free guest AI credits reached. Sign in with Google for additional starter credits.'
              : 'AI generation credits exhausted for this session.',
          code: 'CREDITS_EXHAUSTED',
          creditsRemaining: result.creditsRemaining,
          mode: result.mode,
        });
        return;
      }

      // Automatically refund credit if an upstream provider error returns HTTP >= 500
      res.on('finish', () => {
        if (res.statusCode >= 500) {
          this.refund(authReq, cost);
        }
      });

      next();
    };
  }
}

/**
 * Constant-time HMAC-SHA256 verification for payment gateway webhooks
 * (Stripe / Razorpay / Lemon Squeezy custom webhook secret).
 */
export function verifyBillingWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string
): boolean {
  if (!secret || !signatureHeader) return false;
  const normalizedSig = signatureHeader.replace(/^sha256=/i, '').trim();
  if (!/^[0-9a-f]{64}$/i.test(normalizedSig)) return false;

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf-8')
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const providedBuf = Buffer.from(normalizedSig, 'hex');
  if (expectedBuf.length !== providedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
