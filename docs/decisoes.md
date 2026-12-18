# Decisões de produto

Tomadas sem consulta ao dono, que pediu para não ser perguntado. Para mudar uma, ajuste o código em `src/lib/dominio.ts`, as regras em `firestore.rules` e esta página.

## Conta

- Usuário e senha, sem e-mail. O usuário tem de 3 a 20 caracteres (`a-z`, `0-9`, `_`, `.`, sempre minúsculo) e é único: o Firebase Auth usa `<usuario>@acordei.local` e o Firestore guarda uma reserva em `acordei_usernames/<usuario>`, criada junto com o perfil e que as regras nunca deixam alterar.
- Senha com no mínimo 6 caracteres (limite do Firebase Auth). Não há recuperação: se alguém esquecer, o dono redefine com `scripts/redefinir-senha.mjs` (ver `docs/firebase.md`).
- Na primeira entrada a pessoa escolhe apelido (2 a 20 caracteres) e personagem. Os dois mudam no Perfil.
- Um grupo global só. O perfil já guarda `grupo: "global"` (as regras exigem esse valor) para que grupos entrem depois sem migrar dados.

## Check-in

- Um por pessoa por dia, em `acordei_checkins/<uid>_<AAAA-MM-DD>`. A hora é `serverTimestamp`, conferida pelas regras (`at == request.time`); o dia do documento também é conferido contra a hora do servidor.
- Dia e horas em America/Sao_Paulo. As regras usam UTC-3 fixo, porque o Brasil não tem horário de verão desde 2019.
- Janela: das 03:00 até antes das 13:00. Antes, o app diz que ainda é madrugada; depois, que o horário passou. As regras recusam fora da janela.
- Desfazer: só o dono e só nos 5 minutos seguintes (toque sem querer). A hora nunca é editável.
- Sem internet o botão não funciona (a hora precisa vir do servidor), e o app não guarda check-in na fila para não entrar depois com outra hora.

## Ranking (7 e 30 dias)

- O período são os últimos 7 ou 30 dias, contando hoje.
- Média da hora de acordar **só dos dias com check-in contado**. Faltar num dia útil não piora a média, mas também não conta como dia: a contagem de dias ao lado mostra quanto a média representa.
- Sem mínimo de dias: o ranking mostra todo mundo a partir do primeiro check-in contado (decisão do dono). Por isso a contagem de dias aparece ao lado de cada pessoa ("1 dia · 0 vitórias"): uma média de 1 dia é visivelmente uma média de 1 dia. Quem não tem nenhum dia contado no período fica numa lista à parte, "Sem check-in no período".
- Ordem: média arredondada ao minuto (o que aparece na tela), depois mais dias contados, depois mais vitórias, depois apelido. Empate é mesma média no minuto, mesmos dias e mesmas vitórias: as pessoas dividem a posição e a linha diz "empate".
- Vitória ("primeiro do dia"): o check-in contado mais cedo do dia, desde que haja pelo menos dois contados naquele dia (sozinho não vence).

## Escudo de fim de semana ("Blindar sexta a domingo")

- Chave por pessoa, no Perfil. Ligado, **sexta, sábado e domingo** não contam para ela: o check-in desses dias não entra na média, nos dias contados nem nas vitórias, e faltar neles não pesa. Um ícone de escudo aparece ao lado do nome em todas as telas.
- O escudo vale de forma retroativa: ligar ou desligar muda o ranking do período inteiro, não só dos dias futuros. É a regra mais simples de explicar.
- O check-in de um dia blindado continua sendo registrado e aparece na tela Hoje e no Histórico ("não conta"), só não entra nas contas.
- O dia da semana é o de Brasília.

## Personagens

Quatro, a partir das imagens do dono: Louva Madruga (louva-a-deus de camiseta preta), Sapo de Gala (sapo de smoking e gravata borboleta), Lagarto Solar (lagarto de terno e óculos escuros) e Seu Cágado (tartaruga barbuda de roupa escura). Cada um tem três poses (parado, dormindo, acordado), usadas na tela Hoje. Os sprites são feitos à mão em código (`scripts/gerar-sprites.mjs`): o Gemini de imagem estava sem cota na chave disponível (plano gratuito, limite 0). As imagens originais não estão no repositório.

## Visual

Inspirado no Habitica: roxo suave e pouco saturado, cartões grossos com sombra dura, fonte pixel só em títulos e horas, sem gráficos decorativos. Mobile primeiro, instalável (PWA).
