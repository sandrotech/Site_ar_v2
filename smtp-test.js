// test-smtp.js
require("dotenv").config();
const nodemailer = require("nodemailer");

function mustEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`❌ Variável de ambiente ausente: ${name}`);
    process.exit(1);
  }
  return v;
}

(async () => {
  const host = mustEnv("SMTP_HOST");
  const port = Number(mustEnv("SMTP_PORT"));
  const user = mustEnv("SMTP_USER");
  const pass = mustEnv("SMTP_PASS");
  const secure = String(process.env.SMTP_SECURE || "").toLowerCase() === "true";

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure, // para 587 normalmente é false (STARTTLS)
    auth: { user, pass },

    // Força uso de STARTTLS na 587 (boa prática)
    requireTLS: true,

    // Logs para ajudar a debugar
    logger: true,
    debug: true,

    // Timeouts para não ficar travado
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,

    // TLS options (deixe assim em produção)
    tls: {
      servername: host,
      // Se der erro de certificado e você souber o que está fazendo,
      // pode testar temporariamente com rejectUnauthorized: false
      // (NÃO recomendado em produção).
      // rejectUnauthorized: false,
    },
  });

  try {
    console.log("🔎 Testando conexão SMTP (verify)...");
    await transporter.verify();
    console.log("✅ Conexão e autenticação SMTP OK!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Falha ao conectar/autenticar no SMTP.");
    console.error("Erro:", err && err.message ? err.message : err);
    if (err && err.code) console.error("Code:", err.code);
    if (err && err.response) console.error("Response:", err.response);
    process.exit(1);
  }
})();
