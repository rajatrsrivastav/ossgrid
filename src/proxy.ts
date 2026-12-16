import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// In-memory sliding-window rate limiter (sufficient for serverless edge)
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string, maxRequests = 30, windowMs = 10000): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter((t) => t > now - windowMs);
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return timestamps.length > maxRequests;
}

export function proxy(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

  if (isRateLimited(ip)) {
    return new NextResponse("Too Many Requests", { status: 429 });
  }

  return NextResponse.next();
}

// Directory pages use the build-time slug list and need no request-time proxy.
export const config = { matcher: ["/api/:path*"] };
