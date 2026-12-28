import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hora em milissegundos

// Em memória: na Vercel cada instância tem o próprio contador, que se perde quando
// ela é reciclada. Serve como primeira barreira; o limite global fica no Vercel Firewall.
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function getClientIp(request: NextRequest): string {
  // A Vercel sobrescreve estes headers, então o cliente não consegue forjá-los lá
  return (
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

function removeExpired(now: number) {
  rateLimitMap.forEach((entry, ip) => {
    if (now > entry.resetTime) rateLimitMap.delete(ip);
  });
}

export function proxy(request: NextRequest) {
  if (request.method !== 'POST') {
    return NextResponse.next();
  }

  const now = Date.now();
  removeExpired(now);

  const ip = getClientIp(request);
  const entry = rateLimitMap.get(ip) ?? { count: 0, resetTime: now + RATE_LIMIT_WINDOW };
  const allowed = entry.count < RATE_LIMIT_MAX;

  if (allowed) {
    entry.count++;
    rateLimitMap.set(ip, entry);
  }

  const secondsLeft = Math.ceil((entry.resetTime - now) / 1000);
  const minutesLeft = Math.ceil(secondsLeft / 60);

  const response = allowed
    ? NextResponse.next()
    : NextResponse.json(
        {
          code: 'RATE_LIMITED',
          error: `Limite de ${RATE_LIMIT_MAX} emails por hora atingido. Tente novamente em ${minutesLeft} minutos.`,
          retryAfter: minutesLeft,
        },
        { status: 429, headers: { 'Retry-After': String(secondsLeft) } }
      );

  response.headers.set('X-RateLimit-Limit', String(RATE_LIMIT_MAX));
  response.headers.set('X-RateLimit-Remaining', String(RATE_LIMIT_MAX - entry.count));
  response.headers.set('X-RateLimit-Reset', String(entry.resetTime));

  return response;
}

export const config = {
  matcher: '/api/send',
};
