import type { NextApiRequest, NextApiResponse } from "next";
import { Resend } from "resend";
import validator from "validator";
import { buildContactEmail } from "@/lib/contact-email";
import { CONTACT_LIMITS as LIMITS } from "@/lib/contact-limits";

// O site traduz pelo `code`; `error` é a descrição legível para quem chama a API
function fail(res: NextApiResponse, status: number, code: string, error: string) {
  return res.status(status).json({ code, error });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(res, 405, "METHOD_NOT_ALLOWED", "Método não permitido");
  }

  try {
    let body = req.body;

    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return fail(res, 400, "INVALID_BODY", "Formato JSON inválido");
      }
    }

    if (!body || typeof body !== "object") {
      return fail(res, 400, "INVALID_BODY", "Corpo da requisição inválido.");
    }

    const { name, email, message } = body;

    if (!name || typeof name !== "string") {
      return fail(res, 400, "NAME_INVALID", "Nome é obrigatório.");
    }

    // Remove caracteres de controle para impedir injeção de cabeçalhos no assunto
    const cleanName = name.replace(/[\x00-\x1F\x7F]/g, "").trim();

    if (cleanName.length < LIMITS.nameMin) {
      return fail(res, 400, "NAME_INVALID", `Nome deve ter pelo menos ${LIMITS.nameMin} caracteres.`);
    }

    if (cleanName.length > LIMITS.nameMax) {
      return fail(res, 400, "NAME_INVALID", `Nome não pode exceder ${LIMITS.nameMax} caracteres.`);
    }

    if (!email || typeof email !== "string") {
      return fail(res, 400, "EMAIL_INVALID", "Email é obrigatório.");
    }

    const cleanEmail = email.trim();

    if (cleanEmail.length > LIMITS.emailMax) {
      return fail(res, 400, "EMAIL_INVALID", "Email muito longo.");
    }

    if (!validator.isEmail(cleanEmail)) {
      return fail(res, 400, "EMAIL_INVALID", "Email inválido.");
    }

    if (!message || typeof message !== "string") {
      return fail(res, 400, "MESSAGE_INVALID", "Mensagem é obrigatória.");
    }

    const cleanMessage = message.trim();

    if (cleanMessage.length < LIMITS.messageMin) {
      return fail(res, 400, "MESSAGE_INVALID", `Mensagem deve ter pelo menos ${LIMITS.messageMin} caracteres.`);
    }

    if (cleanMessage.length > LIMITS.messageMax) {
      return fail(res, 400, "MESSAGE_INVALID", `Mensagem não pode exceder ${LIMITS.messageMax} caracteres.`);
    }

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.error("[API /send] RESEND_API_KEY não configurada");
      return fail(res, 500, "SERVER_CONFIG", "Configuração do servidor incompleta. Entre em contato com o administrador.");
    }

    // Criado aqui, e não no módulo, porque o construtor lança erro sem a chave
    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to: process.env.CONTACT_EMAIL || "bruno.ccharnock@gmail.com",
      replyTo: cleanEmail,
      subject: `${cleanName} entrou em contato via Web Portfólio`,
      ...buildContactEmail({ name: cleanName, email: cleanEmail, message: cleanMessage }),
    });

    if (error || !data?.id) {
      console.error("[API /send] Erro Resend:", JSON.stringify(error));
      return fail(res, 500, "SEND_FAILED", "Erro ao enviar email. Tente novamente mais tarde.");
    }

    return res.status(200).json({ message: "Email enviado com sucesso!", id: data.id });
  } catch (error) {
    console.error("[API /send] Erro ao processar requisição:", error);
    return fail(res, 500, "SEND_FAILED", "Erro interno do servidor. Tente novamente mais tarde.");
  }
}
