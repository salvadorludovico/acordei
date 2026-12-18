// Redefine a senha de um amigo (o app não tem "esqueci a senha"). Só o dono do projeto Firebase consegue rodar.
// Uso: node scripts/redefinir-senha.mjs <usuario> [nova-senha]   (sem nova senha, gera uma e mostra)
// Credencial: o login do gcloud da conta dona do projeto Firebase (`gcloud auth login`). Se o gcloud tem várias contas,
// diga qual com GCLOUD_ACCOUNT=<e-mail>. Projeto: FIREBASE_PROJECT_ID (padrão: o do .firebaserc).
// Fala direto com a API de administração do Firebase Auth, sem dependências.
import fs from "node:fs";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const [usuarioBruto, senhaPedida] = process.argv.slice(2);
if (!usuarioBruto) { console.error("Uso: node scripts/redefinir-senha.mjs <usuario> [nova-senha]"); process.exit(1); }
const usuario = usuarioBruto.trim().toLowerCase();
const senha = senhaPedida ?? crypto.randomBytes(6).toString("base64url");
if (senha.length < 6) { console.error("A senha precisa ter pelo menos 6 caracteres."); process.exit(1); }

const projectId = process.env.FIREBASE_PROJECT_ID || JSON.parse(fs.readFileSync(".firebaserc", "utf8")).projects.default;
const conta = process.env.GCLOUD_ACCOUNT ? [`--account=${process.env.GCLOUD_ACCOUNT}`] : [];
const token = execFileSync("gcloud", ["auth", "print-access-token", ...conta]).toString().trim();

async function api(caminho, corpo) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${projectId}/${caminho}`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "x-goog-user-project": projectId, "content-type": "application/json" },
    body: JSON.stringify(corpo)
  });
  const j = await r.json();
  if (!r.ok) { console.error(`Erro ${r.status}: ${j.error?.message ?? JSON.stringify(j)}`); process.exit(1); }
  return j;
}

const achou = await api("accounts:lookup", { email: [`${usuario}@acordei.local`] });
const localId = achou.users?.[0]?.localId;
if (!localId) { console.error(`Não existe o usuário "${usuario}".`); process.exit(1); }
await api("accounts:update", { localId, password: senha });
console.log(`Senha de "${usuario}" redefinida no projeto ${projectId}.${senhaPedida ? "" : ` Nova senha: ${senha}`}`);
