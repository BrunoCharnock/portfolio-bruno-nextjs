export interface ContactEmailData {
  name: string;
  email: string;
  message: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// HTML montado à mão: todo valor vindo do usuário precisa passar por escapeHtml
export function buildContactEmail({ name, email, message }: ContactEmailData) {
  const divider = '<hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0" />';

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="font-family:Arial,sans-serif;background-color:#f4f4f4;margin:0;padding:20px">
    <div style="background-color:#ffffff;padding:20px;margin:0 auto;max-width:600px;border-radius:8px">
      <p style="font-size:18px;font-weight:bold;margin:0 0 10px">Nova mensagem do portfólio</p>
      ${divider}
      <p style="font-size:14px;margin:0 0 8px"><strong>Nome:</strong> ${escapeHtml(name)}</p>
      <p style="font-size:14px;margin:0 0 16px"><strong>Email:</strong> ${escapeHtml(email)}</p>
      ${divider}
      <p style="font-size:14px;line-height:1.6;white-space:pre-wrap;margin:0">${escapeHtml(message)}</p>
    </div>
  </body>
</html>`;

  const text = `Nova mensagem do portfólio\n\nNome: ${name}\nEmail: ${email}\n\n${message}\n`;

  return { html, text };
}
