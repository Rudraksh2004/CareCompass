import { NextResponse } from "next/server";

const FIREBASE_API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || process.env.FIREBASE_WEB_API_KEY || "AIzaSyC6WEcJPzr6nJnDOFB1e1anuAQR58-vtCA";

export interface AuthenticatedUser {
  uid: string;
  email?: string;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const MAX_RATE_LIMIT_ENTRIES = 5000;

function cleanupRateLimitStore(now: number) {
  if (rateLimitStore.size <= MAX_RATE_LIMIT_ENTRIES) return;
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Verifies a Firebase ID token from the Authorization: Bearer <token> header
 * using Google Identity Toolkit's accounts:lookup endpoint.
 */
export async function authenticateRequest(
  req: Request
): Promise<{ user: AuthenticatedUser } | { errorResponse: NextResponse }> {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) {
    return {
      errorResponse: NextResponse.json(
        { error: "Invalid authentication token." },
        { status: 401 }
      ),
    };
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      }
    );

    if (!verifyRes.ok) {
      return {
        errorResponse: NextResponse.json(
          { error: "Invalid or expired session. Please sign in again." },
          { status: 401 }
        ),
      };
    }

    const data = await verifyRes.json();
    const firebaseUser = data?.users?.[0];

    if (!firebaseUser?.localId || firebaseUser.disabled) {
      return {
        errorResponse: NextResponse.json(
          { error: "Unauthorized account." },
          { status: 401 }
        ),
      };
    }

    return {
      user: {
        uid: String(firebaseUser.localId),
        email: typeof firebaseUser.email === "string" ? firebaseUser.email : undefined,
      },
    };
  } catch (err) {
    console.error("Token verification error:", err);
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication verification failed." },
        { status: 500 }
      ),
    };
  }
}

/**
 * Sliding-window in-memory rate limiter keyed by user UID and route.
 */
export function checkRateLimit(
  uid: string,
  routeKey: string,
  maxRequests = 30,
  windowMs = 60_000
): NextResponse | null {
  const now = Date.now();
  cleanupRateLimitStore(now);

  const key = `${routeKey}:${uid}`;
  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

  existing.count += 1;
  return null;
}

/**
 * Safely parses a JSON request body with a size guard.
 */
export async function parseJsonBody<T = Record<string, unknown>>(
  req: Request,
  maxBytes = 256_000
): Promise<{ data: T } | { errorResponse: NextResponse }> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return {
        errorResponse: NextResponse.json(
          { error: "Request payload too large." },
          { status: 413 }
        ),
      };
    }
  }

  try {
    const raw = await req.text();
    if (Buffer.byteLength(raw, "utf8") > maxBytes) {
      return {
        errorResponse: NextResponse.json(
          { error: "Request payload too large." },
          { status: 413 }
        ),
      };
    }
    const parsed = JSON.parse(raw) as T;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        errorResponse: NextResponse.json(
          { error: "Invalid JSON payload." },
          { status: 400 }
        ),
      };
    }
    return { data: parsed };
  } catch {
    return {
      errorResponse: NextResponse.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      ),
    };
  }
}

/**
 * Combines authentication and rate limiting for API routes.
 */
export async function requireApiAuth(
  req: Request,
  routeKey: string,
  maxRequests = 30,
  windowMs = 60_000
): Promise<{ user: AuthenticatedUser } | { errorResponse: NextResponse }> {
  const authResult = await authenticateRequest(req);
  if ("errorResponse" in authResult) {
    return authResult;
  }

  const rateLimitError = checkRateLimit(
    authResult.user.uid,
    routeKey,
    maxRequests,
    windowMs
  );
  if (rateLimitError) {
    return { errorResponse: rateLimitError };
  }

  return authResult;
}

export function isValidFirestoreId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 128 &&
    /^[a-zA-Z0-9_-]+$/.test(value)
  );
}
