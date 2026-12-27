import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * Admin gate for endpoints that expose customer PII or mutate/reset data
 * (providers list, quota-reset webhook, test lead generator).
 *
 * - If ADMIN_TOKEN is set, callers must send it as `x-admin-token` header
 *   or `Authorization: Bearer <token>` (the dashboard/test-tools UI reads it
 *   from localStorage key "leadroute_admin_token").
 * - If ADMIN_TOKEN is unset, access is allowed only outside production, or
 *   when ALLOW_PUBLIC_DEMO=true is explicitly set (public demo mode: anyone
 *   can view leads and reset data — only use with throwaway demo data).
 * - Otherwise (production, no token configured) it fails closed.
 */
function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (token) {
    const header =
      req.headers.get("x-admin-token") ||
      (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    return !!header && safeEqual(header, token);
  }
  if (process.env.ALLOW_PUBLIC_DEMO === "true") return true;
  return process.env.NODE_ENV !== "production";
}

export function adminDenied(): NextResponse {
  const configured = !!process.env.ADMIN_TOKEN;
  return NextResponse.json(
    {
      error: configured
        ? "Admin token required"
        : "Admin access is not configured (set ADMIN_TOKEN, or ALLOW_PUBLIC_DEMO=true for a throwaway public demo)",
    },
    { status: configured ? 401 : 503 }
  );
}

/**
 * Webhook authentication. If WEBHOOK_SECRET is set, the sender must sign the
 * raw body: `x-webhook-signature: sha256=<hex HMAC-SHA256(rawBody, secret)>`.
 * The admin token / demo rules above are accepted as an alternative so the
 * test-tools UI keeps working.
 */
export function isWebhookAuthorized(req: NextRequest, rawBody: string): boolean {
  const secret = process.env.WEBHOOK_SECRET;
  if (secret) {
    const sig = (req.headers.get("x-webhook-signature") || "").replace(/^sha256=/i, "");
    if (sig) {
      const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
      if (safeEqual(sig.toLowerCase(), expected)) return true;
    }
  }
  return isAdminAuthorized(req);
}

/**
 * Best-effort in-memory per-IP rate limit. On serverless each instance has
 * its own counter, so this blunts casual abuse/spam rather than guaranteeing
 * a hard cap — put a real limiter (e.g. Upstash/Vercel WAF) in front for a
 * production deployment with real customer data.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimited(req: NextRequest, key: string, limit: number, windowMs: number): boolean {
  const ip =
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const bucket = buckets.get(bucketKey);
  if (!bucket || now >= bucket.resetAt) {
    buckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [k, v] of buckets) if (now >= v.resetAt) buckets.delete(k);
    }
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

export function tooManyRequests(): NextResponse {
  return NextResponse.json({ error: "Too many requests, please slow down" }, { status: 429 });
}
