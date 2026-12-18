# Acordei: notas para agentes

- Português do Brasil em toda a interface e nos textos. Sem travessão longo; use vírgula. Na tela, o botão principal é "Acordei!" e o escudo é "Blindar sábado e domingo".
- Decisões de produto (janela, ranking, escudo) em `docs/decisoes.md`. Regras puras em `src/lib/dominio.ts`; mudou lá, mude `firestore.rules` (janela, 5 minutos de desfazer, lista de personagens) e os testes.
- Estado e Firebase: `src/lib/dados.tsx` (assinaturas e gravações), `src/lib/firebase.ts`. Coleções com prefixo `acordei_`, porque o projeto Firebase é dividido com o LastSet (ver `docs/firebase.md`). Mudou coleção ou campo? Atualize `firestore.rules` e rode `npm run rules:test` (emulador, precisa de Java).
- Conta é usuário + senha: o Firebase Auth recebe `<usuario>@acordei.local`. Não há recuperação de senha, só `scripts/redefinir-senha.mjs`, rodado pelo dono.
- Personagens: sprites SVG em `public/personagens`, gerados por `npm run sprites` (`scripts/gerar-sprites.mjs`); nomes em `src/lib/personagens.ts`. Ícones das abas são grades de pixels em `src/components/ui.tsx`.
- Visual: roxo suave, cartões com borda grossa e sombra dura, "Press Start 2P" só em títulos e horas. Sem gráficos decorativos. Tokens em `src/styles.css` (`:root`).
- Antes de concluir: `npm test`, `npm run rules:test` e `npm run build`.
