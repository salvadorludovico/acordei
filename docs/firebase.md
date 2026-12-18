# Firebase, publicação e senhas

## Qual projeto

O app usa hoje o projeto Firebase **`lastset-gym-app`** (o do LastSet), com coleções separadas `acordei_users`, `acordei_usernames`, `acordei_checkins`, `acordei_metas` e `acordei_compras`. Motivo: o login por usuário e senha precisa do Firebase Auth inicializado, e num projeto novo isso exige um clique no console (Authentication, Começar) que a linha de comando não faz sem faturamento ligado.

Já existe um projeto próprio, **`acordei-app`** (web app e Firestore criados, regras do Acordei publicadas). Para migrar quando o dono quiser:

1. Console do Firebase, projeto `acordei-app`, Authentication, "Começar", Sign-in method, ativar **E-mail/senha**.
2. Authentication, Settings, Authorized domains: adicionar o domínio de produção.
3. Na Vercel, trocar as variáveis `VITE_FIREBASE_*` pelas do `acordei-app` (`npx firebase-tools apps:sdkconfig WEB --project acordei-app`) e publicar de novo.

As contas e os check-ins já criados no `lastset-gym-app` não migram sozinhos (contas novas no outro projeto).

## Regras do Firestore (atenção: o banco é dividido)

O Firestore tem um conjunto de regras por banco. No `lastset-gym-app`, as regras publicadas são as do LastSet **mais** o bloco do Acordei, juntados por `scripts/mesclar-regras.mjs`:

```sh
node scripts/mesclar-regras.mjs ../lastset/firestore.rules > /tmp/regras/firestore.rules
echo '{"firestore":{"rules":"firestore.rules"}}' > /tmp/regras/firebase.json
cd /tmp/regras && npx firebase-tools deploy --only firestore:rules --project lastset-gym-app
```

O LastSet publica o `firestore.rules` dele sozinho (GitHub Actions) quando esse arquivo muda no `main`, e isso **apaga o bloco do Acordei**. Enquanto o bloco não estiver no arquivo do LastSet, depois de qualquer mudança lá, rode os comandos acima de novo (as regras do Acordei fecham por padrão: sem o bloco, o app só deixa de funcionar, sem abrir dados). A solução definitiva é colar o bloco no `firestore.rules` do LastSet ou migrar para o `acordei-app`.

No `acordei-app` basta `npx firebase-tools deploy --only firestore:rules --project acordei-app` neste repositório.

## Senha esquecida

O app não tem recuperação de senha (a conta não tem e-mail). O dono redefine:

```sh
GCLOUD_ACCOUNT=<conta dona do projeto> node scripts/redefinir-senha.mjs <usuario> [nova-senha]
```

Sem a nova senha, o script gera uma e mostra; passe-a à pessoa. Usa o login do `gcloud` da conta dona do projeto.

## Publicação

Vercel, projeto `acordei`, ligado ao repositório `salvadorludovico/acordei` (cada push no `main` publica). Variáveis de build `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` e `VITE_FIREBASE_APP_ID` (públicas por natureza). O domínio de produção precisa estar nos domínios autorizados do Firebase Auth do projeto em uso.
