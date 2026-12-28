/** @jest-environment node */
import { NextRequest } from 'next/server';
import { proxy } from '../src/proxy';

const send = (ip: string, method = 'POST') =>
  proxy(new NextRequest('http://localhost/api/send', { method, headers: { 'x-real-ip': ip } }));

describe('Limite de envios', () => {
  afterEach(() => jest.useRealTimers());

  it('deve bloquear o 6º envio do mesmo IP e liberar outros IPs', async () => {
    for (let i = 0; i < 5; i++) expect(send('1.1.1.1').status).toBe(200);

    const blocked = send('1.1.1.1');
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBeTruthy();
    expect(await blocked.json()).toMatchObject({ code: 'RATE_LIMITED', retryAfter: 60 });

    expect(send('2.2.2.2').status).toBe(200);
  });

  it('deve liberar novamente após uma hora', () => {
    jest.useFakeTimers();
    for (let i = 0; i < 6; i++) send('3.3.3.3');
    expect(send('3.3.3.3').status).toBe(429);

    jest.advanceTimersByTime(60 * 60 * 1000 + 1);
    expect(send('3.3.3.3').status).toBe(200);
  });

  it('não deve contar requisições que não são POST', () => {
    for (let i = 0; i < 10; i++) expect(send('4.4.4.4', 'GET').status).toBe(200);
    expect(send('4.4.4.4').headers.get('X-RateLimit-Remaining')).toBe('4');
  });
});
