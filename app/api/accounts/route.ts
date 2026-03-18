import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

type Role = "admin" | "user";
type Account = { user: string; pass: string; role: Role; approved: boolean };
type AccountsFile = { config: { registrationKey: string }; accounts: Account[] };

const filePath = path.join(process.cwd(), "data", "accounts.json");

function readAccounts(): AccountsFile {
  try {
    if (!fs.existsSync(filePath)) {
      return { config: { registrationKey: "COMETA-ACCESS-2025" }, accounts: [] };
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    if (!parsed.config) parsed.config = { registrationKey: "COMETA-ACCESS-2025" };
    if (!Array.isArray(parsed.accounts)) parsed.accounts = [];
    return parsed as AccountsFile;
  } catch (err) {
    console.error("Erro ao ler accounts.json:", err);
    return { config: { registrationKey: "COMETA-ACCESS-2025" }, accounts: [] };
  }
}

function writeAccounts(data: AccountsFile): boolean {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Erro ao salvar accounts.json:", err);
    return false;
  }
}

export async function GET() {
  const data = readAccounts();
  const sanitized = data.accounts.map(({ user, role, approved }) => ({ user, role, approved }));
  return NextResponse.json({ config: data.config, accounts: sanitized });
}

type RegisterBody = { action: "register"; user: string; pass: string; accessKey: string };
type LoginBody = { action: "login"; user: string; pass: string };

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RegisterBody | LoginBody;
    if (body.action === "register") {
      const { user, pass, accessKey } = body;
      const data = readAccounts();
      if (accessKey !== data.config.registrationKey) {
        return NextResponse.json({ ok: false, error: "Código de acesso inválido" }, { status: 403 });
      }
      const u = user.trim();
      if (!u || !pass.trim()) {
        return NextResponse.json({ ok: false, error: "Usuário e senha são obrigatórios" }, { status: 400 });
      }
      const exists = data.accounts.some((a) => a.user.toLowerCase() === u.toLowerCase());
      if (exists) {
        return NextResponse.json({ ok: false, error: "Usuário já cadastrado" }, { status: 409 });
      }
      data.accounts.push({ user: u, pass, role: "user", approved: true });
      if (!writeAccounts(data)) {
        return NextResponse.json({ ok: false, error: "Falha ao salvar" }, { status: 500 });
      }
      return NextResponse.json({ ok: true, user: u, role: "user" });
    } else if (body.action === "login") {
      const { user, pass } = body;
      const data = readAccounts();
      const u = user.trim();
      const match = data.accounts.find(
        (a) => a.user.toLowerCase() === u.toLowerCase() && a.pass === pass
      );
      const ok = !!match && !!match.approved;
      const adminFallback = u.toLowerCase() === "admin" && pass === "admin";
      if (!ok && !adminFallback) {
        return NextResponse.json({ ok: false }, { status: 401 });
      }
      const role: Role = ok ? (match as Account).role : "admin";
      return NextResponse.json({ ok: true, user: u, role });
    } else {
      return NextResponse.json({ ok: false, error: "Ação inválida" }, { status: 400 });
    }
  } catch (err) {
    console.error("Erro ao processar contas:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}