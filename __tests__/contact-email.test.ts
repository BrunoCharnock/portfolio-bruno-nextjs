import { buildContactEmail } from '../src/lib/contact-email';

describe('buildContactEmail', () => {
  it('deve escapar HTML enviado pelo usuário', () => {
    const { html } = buildContactEmail({
      name: '<img src=x onerror=alert(1)>',
      email: '"a&b"@example.com',
      message: "<script>alert('x')</script>",
    });

    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&quot;a&amp;b&quot;@example.com');
    expect(html).toContain('&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;');
  });

  it('deve gerar a versão em texto sem escapar', () => {
    const { text } = buildContactEmail({
      name: "Ana D'Ávila",
      email: 'ana@example.com',
      message: 'Linha 1\nLinha 2',
    });

    expect(text).toContain("Nome: Ana D'Ávila");
    expect(text).toContain('Linha 1\nLinha 2');
  });
});
