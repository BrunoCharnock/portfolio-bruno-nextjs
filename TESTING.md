# 🧪 Guia de Testes

Os testes usam Jest e React Testing Library e ficam em `__tests__/`.

## Comandos

```bash
npm test                # Executa tudo uma vez
npm run test:watch      # Reexecuta ao modificar arquivos
npm run test:coverage   # Gera o relatório em coverage/lcov-report/index.html
npm run test:ci         # Usado no GitHub Actions
```

## O que é testado

| Arquivo | Cobertura |
|---------|-----------|
| `send.test.ts` | API `/api/send`: validações, códigos de erro, `replyTo` e falhas do Resend |
| `contact-email.test.ts` | Corpo do email e escape de HTML |
| `contact.test.tsx` | Formulário: erros por campo, envio e tradução dos erros da API |
| `proxy.test.ts` | Limite de envios por IP |
| `projects.test.tsx` | Seção de projetos: dados do servidor, busca no navegador, filtros e erros |
| `home.test.ts` | `getStaticProps`: falha do GitHub no build e na revalidação |
| `translations.test.tsx` | Mesmas chaves nos dois idiomas e textos no HTML gerado |

O envio real de email não é coberto: o Resend é simulado.

## Ao escrever novos testes

- Componentes que usam `useTranslation` precisam do mock de `next/router`:

  ```typescript
  jest.mock('next/router', () => ({
    useRouter: () => ({ locale: 'pt-br', locales: ['pt-br', 'en'], asPath: '/', push: jest.fn() }),
  }));
  ```

- Limpe os mocks entre os testes com `jest.clearAllMocks()` no `beforeEach`.
- Para código que usa `NextRequest`, inicie o arquivo com `/** @jest-environment node */`.
- O `jest.setup.js` silencia `console.log`, `console.warn` e `console.error`.
