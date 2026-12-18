# Desenvolvimento

```sh
npm install
npm test              # regras puras (ranking, escudo, ouro, metas)
npm run rules:test    # regras do Firestore no emulador (precisa de Java)
npm run build         # tsc + vite
```

## Rodar com dados de demonstração (emuladores, sem tocar no Firebase de verdade)

```sh
npm run emuladores            # terminal 1: Auth e Firestore locais
node scripts/demo.mjs         # terminal 2: cria 5 pessoas com histórico (senha 123456)
npm run dev:demo              # terminal 2: app em http://localhost:5199
```

Entre com `salvador` / `123456`. O modo demo abre o início do dia às 0h no app e nas regras do emulador, para testar a qualquer hora, e já traz metas e uma compra de exemplo.

## Rodar contra um Firebase de verdade

Copie `.env.example` para `.env.local`, preencha e rode `npm run dev`.

## Sprites e ícones

`npm run sprites` refaz os SVGs de `public/personagens`. `node scripts/gerar-icones.mjs` refaz os ícones do PWA a partir do sapo.
