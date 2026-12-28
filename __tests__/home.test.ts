import type { GetStaticPropsContext } from 'next';
import { getStaticProps } from '../src/pages/index';

const mockFetch = jest.fn();
global.fetch = mockFetch;
AbortSignal.timeout = jest.fn(() => new AbortController().signal);

const run = () => getStaticProps({} as GetStaticPropsContext);

describe('getStaticProps da página inicial', () => {
  const originalPhase = process.env.NEXT_PHASE;
  afterEach(() => {
    if (originalPhase === undefined) delete process.env.NEXT_PHASE;
    else process.env.NEXT_PHASE = originalPhase;
  });

  it('deve publicar a página sem projetos se o GitHub falhar no build', async () => {
    process.env.NEXT_PHASE = 'phase-production-build';
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    expect(await run()).toEqual({ props: { projects: null }, revalidate: 60 });
  });

  it('deve propagar o erro na revalidação, para manter a página anterior', async () => {
    delete process.env.NEXT_PHASE;
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403 });

    await expect(run()).rejects.toThrow('403');
  });
});
