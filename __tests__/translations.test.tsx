import { renderToString } from 'react-dom/server';
import { useRouter } from 'next/router';
import Home from '../src/pages/index';
import en from '../src/locales/en.json';
import ptBr from '../src/locales/pt-br.json';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

function flattenKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' ? flattenKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`]
  );
}

const renderHome = (locale: string) => {
  (useRouter as jest.Mock).mockReturnValue({
    locale,
    locales: ['pt-br', 'en'],
    asPath: '/',
    push: jest.fn(),
  });
  return renderToString(<Home projects={null} />);
};

describe('Traduções', () => {
  it('deve ter as mesmas chaves em todos os idiomas', () => {
    expect(flattenKeys(en).sort()).toEqual(flattenKeys(ptBr).sort());
  });

  it.each([
    ['pt-br', ptBr],
    ['en', en],
  ])('deve incluir os textos no HTML pré-renderizado (%s)', (locale, messages) => {
    const html = renderHome(locale);

    expect(html).toContain(messages.landing.greeting);
    expect(html).toContain(messages.projects.loading);
    Object.values(messages.projects.featured).forEach(({ title, description }) => {
      expect(html).toContain(title);
      expect(html).toContain(description);
    });
    expect(html).toContain(messages.contact.submit);

    const leakedKeys = flattenKeys(messages).filter((key) => html.includes(key));
    expect(leakedKeys).toEqual([]);
  });
});
