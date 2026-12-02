/**
 * ECOPIURA - Servicio de Verificación de Existencia de Correo (DNS MX + SMTP)
 * y Envío Real de Códigos OTP mediante Resend API (sin modo simulado).
 */

import "dotenv/config";
import fs from "node:fs";
import net from "node:net";
import tls from "node:tls";
import dns from "node:dns/promises";
import { Resend } from "resend";

export function maskEmail(email = "") {
  const [local, domain] = String(email).split("@");
  if (!local || !domain) return String(email);
  const visible = local.length <= 2 ? local[0] : local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}

const RESERVED_TLDS = new Set(["invalid", "test", "localhost", "local", "example", "internal"]);
const BLOCKED_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "mailinator.com",
  "yopmail.com",
  "guerrillamail.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "trashmail.com",
  "fakeinbox.com",
  "dispostable.com",
  "throwawaymail.com"
]);

function withTimeout(promise, ms, timeoutCode = "ETIMEOUT") {
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("Tiempo de espera agotado");
      err.code = timeoutCode;
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function isMailboxRejectedMessage(msg = "") {
  const lower = String(msg).toLowerCase();
  if (
    lower.includes("spamhaus") ||
    lower.includes("blocklist") ||
    lower.includes("blacklist") ||
    lower.includes("service unavailable") ||
    lower.includes("client host") ||
    lower.includes("too many")
  ) {
    return false;
  }
  return (
    lower.includes("5.1.1") ||
    lower.includes("user unknown") ||
    lower.includes("unknown user") ||
    lower.includes("no such user") ||
    lower.includes("does not exist") ||
    lower.includes("mailbox unavailable") ||
    lower.includes("mailbox not found") ||
    lower.includes("recipient address rejected") ||
    lower.includes("invalid mailbox") ||
    lower.includes("account that you tried to reach does not exist")
  );
}

/**
 * Sonda ligera SMTP (puerto 25) contra el MX principal para detectar buzones inexistentes
 * cuando la red permite conexiones salientes al puerto 25.
 */
async function probeSmtpMailbox(email, mxHost, timeoutMs = 2800) {
  return new Promise((resolve) => {
    let settled = false;
    let buffer = "";
    let step = 0;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { socket.destroy(); } catch {}
      resolve(result);
    };

    const timer = setTimeout(() => finish({ status: "inconclusive" }), timeoutMs);
    const socket = net.createConnection({ host: mxHost, port: 25 });

    const sendLine = (line) => {
      try {
        socket.write(`${line}\r\n`);
      } catch {
        finish({ status: "inconclusive" });
      }
    };

    socket.on("error", () => finish({ status: "inconclusive" }));

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line || /^\d{3}-/.test(line)) continue;
        const codeMatch = line.match(/^(\d{3})\s?(.*)$/);
        if (!codeMatch) continue;
        const code = parseInt(codeMatch[1], 10);
        const text = codeMatch[2] || "";

        if (step === 0 && code === 220) {
          step = 1;
          sendLine("EHLO ecopiura.local");
        } else if (step === 1 && code >= 200 && code < 300) {
          step = 2;
          sendLine("MAIL FROM:<verificacion@ecopiura.local>");
        } else if (step === 2 && code >= 200 && code < 300) {
          step = 3;
          sendLine(`RCPT TO:<${email}>`);
        } else if (step === 3) {
          sendLine("QUIT");
          if (code >= 200 && code < 300) {
            finish({ status: "valid" });
          } else if (code >= 500 && isMailboxRejectedMessage(text)) {
            finish({ status: "invalid", message: text });
          } else {
            finish({ status: "inconclusive" });
          }
        } else if (code >= 400) {
          sendLine("QUIT");
          finish({ status: "inconclusive" });
        }
      }
    });
  });
}

async function resolveMxViaDoh(domain) {
  const endpoints = [
    `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`
  ];

  let lastErr = null;
  for (const url of endpoints) {
    try {
      const res = await withTimeout(
        fetch(url, { headers: { "Accept": "application/dns-json" } }),
        4000,
        "ETIMEOUT"
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.Status === 3) {
        return { found: false, records: [] };
      }
      if (data?.Status === 0) {
        const answers = Array.isArray(data.Answer) ? data.Answer : [];
        const records = answers
          .filter(a => a && a.type === 15 && typeof a.data === "string")
          .map(a => {
            const parts = a.data.trim().split(/\s+/);
            const priority = parseInt(parts[0], 10);
            const exchange = (parts[1] || "").replace(/\.$/, "");
            return { priority: Number.isFinite(priority) ? priority : 10, exchange };
          })
          .filter(mx => mx.exchange && mx.exchange !== ".");
        return { found: records.length > 0, records };
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("No se pudo consultar DNS sobre HTTPS");
}

async function resolveMxRecords(domain) {
  try {
    const rawMx = await withTimeout(dns.resolveMx(domain), 3500, "ETIMEOUT");
    const records = (Array.isArray(rawMx) ? rawMx : [])
      .filter(mx => mx && mx.exchange && mx.exchange !== ".")
      .map(mx => ({ priority: mx.priority ?? 10, exchange: String(mx.exchange).replace(/\.$/, "") }))
      .sort((a, b) => a.priority - b.priority);
    return { found: records.length > 0, records };
  } catch (err) {
    const code = String(err?.code || "").toUpperCase();
    if (["ENOTFOUND", "ENODATA", "ESERVFAIL"].includes(code)) {
      return { found: false, records: [] };
    }
    const doh = await resolveMxViaDoh(domain);
    const records = doh.records.sort((a, b) => a.priority - b.priority);
    return { found: records.length > 0, records };
  }
}

/**
 * Valida formato estricto, dominio no desechable, registros DNS MX activos
 * y (si está disponible) existencia de buzón vía sonda SMTP o API externa.
 */
export async function verifyEmailExistence(email, options = {}) {
  const normalized = String(email || "").trim().toLowerCase();

  if (!normalized || normalized.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
    return {
      ok: false,
      code: "INVALID_FORMAT",
      error: "Ingresa un correo electrónico válido."
    };
  }

  const [localPart, domain] = normalized.split("@");
  if (!localPart || localPart.length > 64 || localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
    return {
      ok: false,
      code: "INVALID_FORMAT",
      error: "Ingresa un correo electrónico válido."
    };
  }

  if (!domain || domain.length > 253 || domain.includes("..") || domain.startsWith("-") || domain.endsWith("-")) {
    return {
      ok: false,
      code: "INVALID_DOMAIN",
      error: "El correo ingresado no existe o no puede recibir mensajes."
    };
  }

  const labels = domain.split(".");
  const tld = labels[labels.length - 1] || "";
  if (
    labels.length < 2 ||
    tld.length < 2 ||
    !/^[a-z]+$/i.test(tld) ||
    labels.some(l => !/^[a-z0-9-]+$/i.test(l) || l.startsWith("-") || l.endsWith("-"))
  ) {
    return {
      ok: false,
      code: "INVALID_DOMAIN",
      error: "El correo ingresado no existe o no puede recibir mensajes."
    };
  }

  if (RESERVED_TLDS.has(tld) || BLOCKED_DOMAINS.has(domain)) {
    return {
      ok: false,
      code: "BLOCKED_DOMAIN",
      error: "El correo ingresado no existe o no puede recibir mensajes."
    };
  }

  // 1. Verificar registros DNS MX (Mail Exchange)
  let mxRecords = [];
  try {
    const mxResult = await resolveMxRecords(domain);
    mxRecords = mxResult.records || [];

    if (!mxResult.found || mxRecords.length === 0) {
      return {
        ok: false,
        code: "NO_MX",
        error: "El correo ingresado no existe o no puede recibir mensajes."
      };
    }
  } catch {
    if (process.env.ALLOW_OFFLINE_DNS_FALLBACK === "true") {
      return {
        ok: true,
        email: normalized,
        verificationMode: "offline_fallback",
        mxRecords: []
      };
    }

    return {
      ok: false,
      code: "DNS_UNREACHABLE",
      error: "No se pudo verificar si el correo existe en DNS. Comprueba tu conexión o intenta con otro correo."
    };
  }

  // 2. Sonda SMTP opcional contra el servidor MX principal (si el ISP permite puerto 25)
  if (process.env.SMTP_VERIFY_MAILBOX !== "false" && !options.skipSmtpProbe && mxRecords[0]?.exchange) {
    const probe = await probeSmtpMailbox(normalized, mxRecords[0].exchange, 2800);
    if (probe.status === "invalid") {
      return {
        ok: false,
        code: "MAILBOX_NOT_FOUND",
        error: "El correo ingresado no existe o no puede recibir mensajes."
      };
    }
  }

  return {
    ok: true,
    email: normalized,
    verificationMode: "dns_mx",
    mxRecords: mxRecords.map(m => m.exchange)
  };
}

function resolveSmtpConfig() {
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "").trim();
  let host = String(process.env.SMTP_HOST || "").trim();

  if (!host && user) {
    const domain = user.split("@")[1]?.toLowerCase() || "";
    if (domain === "gmail.com" || domain === "googlemail.com") {
      host = "smtp.gmail.com";
    } else if (domain === "outlook.com" || domain === "hotmail.com" || domain === "live.com") {
      host = "smtp-mail.outlook.com";
    } else if (domain === "yahoo.com") {
      host = "smtp.mail.yahoo.com";
    }
  }

  if (!host || !user || !pass) return null;

  const port = parseInt(process.env.SMTP_PORT || (host === "smtp-mail.outlook.com" ? "587" : "465"), 10);
  const secure = process.env.SMTP_SECURE !== undefined
    ? process.env.SMTP_SECURE === "true"
    : port === 465;

  return {
    host,
    port,
    secure,
    user,
    pass,
    from: process.env.SMTP_FROM || process.env.MAIL_FROM_SMTP || `ECOPIURA Seguridad <${user}>`
  };
}

function encodeMimeHeader(text) {
  return `=?UTF-8?B?${Buffer.from(String(text), "utf8").toString("base64")}?=`;
}

function extractEmailAddress(fromHeader) {
  const match = String(fromHeader || "").match(/<([^>]+)>/);
  return (match ? match[1] : String(fromHeader || "")).trim();
}

function buildMimeMessage({ from, to, subject, html, text }) {
  const boundary = `ecopiura_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const htmlB64 = Buffer.from(html, "utf8").toString("base64").replace(/.{1,76}/g, "$&\r\n").trim();
  const textB64 = Buffer.from(text, "utf8").toString("base64").replace(/.{1,76}/g, "$&\r\n").trim();

  return [
    `From: ${from}`,
    `To: <${to}>`,
    `Subject: ${encodeMimeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    textB64,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    htmlB64,
    ``,
    `--${boundary}--`
  ].join("\r\n");
}

function createSmtpReader(sock) {
  let buf = "";
  const pendingLines = [];
  let waiter = null;

  const flushWaiter = () => {
    if (!waiter) return;
    while (pendingLines.length > 0) {
      const line = pendingLines.shift();
      if (/^\d{3}\s/.test(line) || /^\d{3}$/.test(line)) {
        const w = waiter;
        waiter = null;
        w.resolve({ code: parseInt(line.slice(0, 3), 10), message: line });
        return;
      }
    }
  };

  const onData = (chunk) => {
    buf += chunk.toString("utf8");
    const lines = buf.split(/\r?\n/);
    buf = lines.pop() || "";
    for (const line of lines) {
      if (line) pendingLines.push(line);
    }
    flushWaiter();
  };

  const onError = (err) => {
    if (waiter) {
      const w = waiter;
      waiter = null;
      w.reject(err);
    }
  };

  const onClose = () => {
    if (waiter) {
      const w = waiter;
      waiter = null;
      w.reject(new Error("El servidor SMTP cerró la conexión inesperadamente."));
    }
  };

  sock.on("data", onData);
  sock.on("error", onError);
  sock.on("close", onClose);

  return {
    nextResponse: () => new Promise((resolve, reject) => {
      waiter = { resolve, reject };
      flushWaiter();
    }),
    detach: () => {
      sock.off("data", onData);
      sock.off("error", onError);
      sock.off("close", onClose);
    }
  };
}

/**
 * Cliente SMTP nativo sobre TLS (465) o STARTTLS (587) para enviar a cualquier destinatario
 */
async function sendViaSmtp(config, { to, subject, html, text }) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let socket = null;
    let reader = null;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(globalTimer);
      try { reader?.detach(); } catch {}
      try { socket?.destroy(); } catch {}
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    const succeed = (info) => {
      if (settled) return;
      settled = true;
      clearTimeout(globalTimer);
      try { reader?.detach(); } catch {}
      try { socket?.end(); } catch {}
      resolve(info);
    };

    const globalTimer = setTimeout(() => {
      fail(new Error(`Tiempo de espera agotado al conectar con el servidor SMTP (${config.host}:${config.port}).`));
    }, 15000);

    const sendCommand = async (cmd, expectedCodes) => {
      const waitResp = reader.nextResponse();
      socket.write(`${cmd}\r\n`);
      const resp = await waitResp;
      if (!expectedCodes.includes(resp.code)) {
        if (resp.code === 535 || resp.code === 534) {
          throw new Error("Credenciales SMTP inválidas. Verifica SMTP_USER y SMTP_PASS en .env (en Gmail usa una Contraseña de Aplicación).");
        }
        if (resp.code >= 500 && isMailboxRejectedMessage(resp.message)) {
          throw new Error("El correo ingresado no existe o no puede recibir mensajes.");
        }
        throw new Error(`Error SMTP (${resp.code}): ${resp.message}`);
      }
      return resp;
    };

    const tlsOpts = {
      host: config.host,
      port: config.port,
      servername: config.host
    };

    const runSession = async () => {
      try {
        socket = config.secure
          ? tls.connect(tlsOpts)
          : net.createConnection({ host: config.host, port: config.port });

        reader = createSmtpReader(socket);

        await new Promise((resConn, rejConn) => {
          socket.once(config.secure ? "secureConnect" : "connect", resConn);
          socket.once("error", rejConn);
        });

        const greeting = await reader.nextResponse();
        if (greeting.code !== 220) {
          throw new Error(`Saludo SMTP inesperado (${greeting.code}): ${greeting.message}`);
        }

        await sendCommand("EHLO ecopiura.local", [250]);

        if (!config.secure) {
          await sendCommand("STARTTLS", [220]);
          reader.detach();
          const upgraded = await new Promise((resTls, rejTls) => {
            const tlsSock = tls.connect({ socket, servername: config.host });
            tlsSock.once("secureConnect", () => resTls(tlsSock));
            tlsSock.once("error", rejTls);
          });
          socket = upgraded;
          reader = createSmtpReader(socket);
          await sendCommand("EHLO ecopiura.local", [250]);
        }

        await sendCommand("AUTH LOGIN", [334]);
        await sendCommand(Buffer.from(config.user, "utf8").toString("base64"), [334]);
        await sendCommand(Buffer.from(config.pass, "utf8").toString("base64"), [235]);

        const fromAddr = extractEmailAddress(config.from) || config.user;
        await sendCommand(`MAIL FROM:<${fromAddr}>`, [250]);
        await sendCommand(`RCPT TO:<${to}>`, [250, 251]);
        await sendCommand("DATA", [354]);

        const mime = buildMimeMessage({
          from: config.from,
          to,
          subject,
          html,
          text
        });
        const stuffed = mime.replace(/^\./gm, "..");
        const dataRespPromise = reader.nextResponse();
        socket.write(`${stuffed}\r\n.\r\n`);
        const dataResp = await dataRespPromise;
        if (dataResp.code !== 250) {
          throw new Error(`El servidor SMTP rechazó el mensaje (${dataResp.code}): ${dataResp.message}`);
        }

        try {
          await sendCommand("QUIT", [221]);
        } catch {}

        succeed({ ok: true, deliveryMode: "smtp", maskedEmail: maskEmail(to) });
      } catch (err) {
        fail(err);
      }
    };

    runSession();
  });
}

function resolveResendApiKey(to) {
  const normalizedTo = String(to || "").trim().toLowerCase();
  if (normalizedTo === "diana.rebek26@gmail.com") {
    return String(process.env.RESEND_API_KEY_DIANA || "").trim();
  }
  if (normalizedTo === "maxlegojaja@gmail.com" && process.env.RESEND_API_KEY_MAX) {
    return String(process.env.RESEND_API_KEY_MAX || "").trim();
  }
  return String(process.env.RESEND_API_KEY || "").trim();
}

/**
 * Devuelve el estado de configuración real del servicio de correo (Resend y/o SMTP)
 */
export function getMailerStatus() {
  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  const apiKeyDiana = String(process.env.RESEND_API_KEY_DIANA || "").trim();
  const apiKeyMax = String(process.env.RESEND_API_KEY_MAX || "").trim();
  const hasResend = Boolean(apiKey || apiKeyDiana || apiKeyMax);
  const smtp = resolveSmtpConfig();
  const from = String(process.env.EMAIL_FROM || process.env.MAIL_FROM || "onboarding@resend.dev").trim();
  if (hasResend && smtp) {
    return { configured: true, provider: "resend+smtp", from };
  }
  if (hasResend) {
    return { configured: true, provider: "resend", from };
  }
  if (smtp) {
    return { configured: true, provider: "smtp", from: smtp.from };
  }
  return { configured: false, provider: "unconfigured", from };
}

/**
 * Envía un correo electrónico real con código OTP de 6 dígitos mediante Resend API
 * seleccionando dinámicamente la API Key según el destinatario (y SMTP si está configurado).
 * Nunca devuelve el código OTP ni recurre a modo simulado.
 */
export async function sendOtpEmail({ to, otp, purpose, recipientName = "" }) {
  const normalizedTo = String(to || "").trim().toLowerCase();

  if (
    process.env.NODE_ENV === "test" &&
    process.env.MAILER_TEST_MODE === "capture" &&
    process.env.MAILER_TEST_CAPTURE_FILE
  ) {
    fs.writeFileSync(
      process.env.MAILER_TEST_CAPTURE_FILE,
      JSON.stringify({ to: normalizedTo, otp, purpose, recipientName, ts: Date.now() }),
      "utf8"
    );
    return {
      ok: true,
      deliveryMode: "test-capture",
      messageId: `test_${Date.now()}`,
      maskedEmail: maskEmail(normalizedTo)
    };
  }

  const apiKey = resolveResendApiKey(normalizedTo);
  const smtpConfig = resolveSmtpConfig();
  if (!apiKey && !smtpConfig) {
    const missingKey = normalizedTo === "diana.rebek26@gmail.com" ? "RESEND_API_KEY_DIANA" : "RESEND_API_KEY";
    throw new Error(`Servicio de correo no configurado (falta ${missingKey} o credenciales SMTP en .env).`);
  }

  const from = String(process.env.EMAIL_FROM || process.env.MAIL_FROM || "onboarding@resend.dev").trim();
  const isAdmin2FA = purpose === "ADMIN_2FA";
  const subject = isAdmin2FA
    ? "ECOPIURA - Código de Verificación 2FA (Acceso Administrador)"
    : "ECOPIURA - Código OTP de Activación de Cuenta Fiscalizador";

  const actionText = isAdmin2FA
    ? "Se ha solicitado un inicio de sesión con privilegios de Administrador."
    : "El Administrador ha iniciado el registro de tu cuenta institucional de Fiscalizador Ambiental.";

  const text = `${recipientName ? `Hola ${recipientName},\n` : ""}${actionText}\n\nTu código de verificación OTP (6 dígitos) es: ${otp}\nEste código expira en 5 minutos y es de un solo uso.`;

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF;">
      <h2 style="margin: 0 0 8px 0; color: #0F172A;">ECO<span style="color: #059669;">PIURA</span></h2>
      <p style="color: #475569; font-size: 14px; line-height: 1.5;">
        ${recipientName ? `Hola <strong>${recipientName}</strong>,<br>` : ""}${actionText}
      </p>
      <div style="margin: 20px 0; padding: 16px; background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 10px; text-align: center;">
        <span style="display: block; font-size: 11px; color: #64748B; text-transform: uppercase; letter-spacing: 0.08em;">Código de verificación OTP</span>
        <strong style="display: block; font-size: 32px; letter-spacing: 8px; color: #0F172A; margin-top: 6px;">${otp}</strong>
      </div>
      <p style="color: #64748B; font-size: 12px; margin: 0;">
        Este código expira en <strong>5 minutos</strong> y es de un solo uso. Si no solicitaste esta acción, ignora este mensaje.
      </p>
    </div>
  `;

  if (apiKey) {
    const resend = new Resend(apiKey);
    let response;
    try {
      response = await resend.emails.send({
        from,
        to: [to],
        subject,
        html
      });
    } catch (err) {
      if (smtpConfig) {
        return await sendViaSmtp(smtpConfig, { to, subject, html, text });
      }
      console.error("[MAILER] Error de conexión al enviar correo con Resend:", err.message);
      throw new Error(`No se pudo conectar con Resend para enviar el correo: ${err.message}`);
    }

    if (response?.error) {
      const errMsg = response.error.message || "Error desconocido de Resend";
      const statusCode = response.error.statusCode || 500;
      const isTestingRestriction =
        statusCode === 403 && String(errMsg).toLowerCase().includes("only send testing emails");

      // Si Resend está limitado por 'onboarding@resend.dev' y hay SMTP configurado, enviar vía SMTP
      if (isTestingRestriction && smtpConfig) {
        return await sendViaSmtp(smtpConfig, { to, subject, html, text });
      }

      console.error(`[MAILER] Resend rechazó el envío (${statusCode}):`, errMsg);
      if (isTestingRestriction) {
        throw new Error(
          "Resend con 'onboarding@resend.dev' solo permite enviar al correo dueño de la cuenta Resend. Para enviar a otros destinatarios, verifica un dominio en resend.com/domains (actualiza MAIL_FROM en .env) o configura SMTP_USER y SMTP_PASS (ej. Gmail con Contraseña de Aplicación) en .env."
        );
      }
      throw new Error(`Error al enviar correo con Resend (${statusCode}): ${errMsg}`);
    }

    return {
      ok: true,
      deliveryMode: "resend",
      messageId: response?.data?.id || null,
      maskedEmail: maskEmail(to)
    };
  }

  return await sendViaSmtp(smtpConfig, { to, subject, html, text });
}
