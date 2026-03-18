import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_KEY = Symbol.for("contact_rate_store");
type RateStore = Map<string, number[]>;
const store: RateStore =
  (globalThis as unknown as Record<string, unknown>)[RATE_KEY as unknown as string] as RateStore ||
  new Map<string, number[]>();
(globalThis as unknown as Record<string, unknown>)[RATE_KEY as unknown as string] = store;

function limit(ip: string, windowMs: number, max: number) {
  const now = Date.now();
  const arr = store.get(ip) || [];
  const recent = arr.filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    store.set(ip, recent);
    return true;
  }
  recent.push(now);
  store.set(ip, recent);
  return false;
}

function emailValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function toHtml(text: string) {
  return escapeHtml(text).replace(/\n/g, "<br>");
}

export async function POST(req: Request) {
  try {
    const ipHeader =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    if (limit(ipHeader, 3 * 60_000, 5)) {
      return NextResponse.json(
        { ok: false, error: "Muitas tentativas. Tente novamente mais tarde." },
        { status: 429 }
      );
    }

    const payload = await req.json();
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const email = typeof payload.email === "string" ? payload.email.trim() : "";
    const subject = typeof payload.subject === "string" ? payload.subject.trim() : "";
    const message = typeof payload.message === "string" ? payload.message.trim() : "";
    const sectorRaw = typeof payload.sector === "string" ? payload.sector.trim() : "";
    const sector = sectorRaw === "Marketing" ? "Marketing" : "SAC";

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ ok: false, error: "Dados incompletos" }, { status: 400 });
    }
    if (!emailValid(email)) {
      return NextResponse.json({ ok: false, error: "E-mail inválido" }, { status: 400 });
    }

    const plain = `Assunto: ${subject}\n\nDe: ${name} <${email}>\n\n${message}\n`;
    const html =
      `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1f2937">` +
      `<p><b>Assunto:</b> ${escapeHtml(subject)}</p>` +
      `<p><b>De:</b> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>` +
      `<p><b>Mensagem:</b></p>` +
      `<p>${toHtml(message)}</p>` +
      `<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0" />` +
      `<p style="color:#6b7280">Enviado em ${new Date().toLocaleString()}</p>` +
      `</div>`;

    const host = process.env.SMTP_HOST || "";
    const port = parseInt(process.env.SMTP_PORT || "", 10);
    const user = process.env.SMTP_USER || "";
    const pass = process.env.SMTP_PASS || "";
    const secureEnv = process.env.SMTP_SECURE;
    const secure = secureEnv === "true" || secureEnv === "1" || port === 465;
    const tlsRejectEnv = process.env.SMTP_TLS_REJECT_UNAUTHORIZED;
    const rejectUnauthorized =
      tlsRejectEnv == null ? undefined : !(tlsRejectEnv === "false" || tlsRejectEnv === "0");

    if (!host || !port || !user || !pass) {
      return NextResponse.json({ ok: false, error: "SMTP não configurado" }, { status: 500 });
    }

    console.log("[CONTACT_SMTP_ENV]", { host, port, user, hasPass: !!pass, secure });

    let info;
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
        ...(rejectUnauthorized !== undefined ? { tls: { rejectUnauthorized } } : {}),
      });
      const toList =
        sector === "Marketing"
          ? ["marketing@cometasupermercados.com.br"]
          : ["sac@cometasupermercados.com.br"];
      info = await transporter.sendMail({
        from: "noreply@cometasupermercados.com.br",
        to: toList,
        subject,
        text: plain,
        html,
        replyTo: email,
      });
    } catch {
      if (port === 587 && secure) {
        const fallback = nodemailer.createTransport({
          host,
          port,
          secure: false,
          auth: { user, pass },
          ...(rejectUnauthorized !== undefined ? { tls: { rejectUnauthorized } } : {}),
        });
        const toList2 =
          sector === "Marketing"
            ? ["marketing@cometasupermercados.com.br"]
            : ["sac@cometasupermercados.com.br"];
        info = await fallback.sendMail({
          from: "noreply@cometasupermercados.com.br",
          to: toList2,
          subject,
          text: plain,
          html,
          replyTo: email,
        });
      } else {
        throw new Error("SMTP send failed");
      }
    }

    return NextResponse.json({ ok: true, id: info.messageId });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
