import { useDados } from "../lib/dados";
import { MIN_DIAS, fmtMin, ranking, type Linha, type Periodo } from "../lib/dominio";
import { irPara, type Rota } from "../lib/route";
import { Cartao, Escudo, Icone, Sprite, Titulo } from "../components/ui";

const dias = (n: number) => `${n} ${n === 1 ? "dia" : "dias"}`;
const vit = (n: number) => `${n} ${n === 1 ? "vitória" : "vitórias"}`;

export function Ranking({ rota }: { rota: Rota }) {
  const { perfis, checkins, hoje, user } = useDados();
  const periodo: Periodo = rota.periodo ?? 7;
  const { ranqueados, fora } = ranking(perfis, checkins, hoje, periodo);
  const min = MIN_DIAS[periodo];
  const ir = (l: Linha) => irPara(`#/historico/${l.perfil.uid}`);

  return (
    <main className="tela">
      <header className="topo"><h1 className="px">Ranking</h1></header>
      <div className="abas2" role="tablist">
        {([7, 30] as const).map(p => (
          <button key={p} role="tab" aria-selected={periodo === p} className={periodo === p ? "on" : ""} onClick={() => irPara(`#/ranking/${p}`)}>{p} dias</button>
        ))}
      </div>
      <p className="sub">Média da hora em que cada um acordou nos últimos {periodo} dias. Quem acorda mais cedo fica por cima.</p>

      {ranqueados.length === 0 && <p className="vazio">Ninguém chegou a {dias(min)} contados ainda. Acorde e registre!</p>}
      <div className="lista">
        {ranqueados.map(l => (
          <Cartao key={l.perfil.uid} destaque={l.perfil.uid === user?.uid} className="linha alta" onClick={() => ir(l)}>
            <span className={`pos ${l.pos === 1 ? "ouro" : ""}`}>{l.pos === 1 ? <Icone nome="trofeu" size={16} /> : `${l.pos}º`}</span>
            <Sprite char={l.perfil.char} pose="acordado" size={48} />
            <span className="nome">
              <span>{l.perfil.nick}{l.perfil.shield && <Escudo />}</span>
              <small>{dias(l.dias)} · {vit(l.vitorias)}{l.empate && " · empate"}</small>
            </span>
            <span className="hora peq">{fmtMin(l.media)}</span>
          </Cartao>
        ))}
      </div>

      {fora.length > 0 && (
        <>
          <Titulo>Ainda sem ranking</Titulo>
          <p className="sub">Precisa de {dias(min)} contados em {periodo} dias para entrar.</p>
          <div className="lista">
            {fora.map(l => (
              <Cartao key={l.perfil.uid} className="linha dorme" onClick={() => ir(l)}>
                <Sprite char={l.perfil.char} pose="idle" size={40} />
                <span className="nome">
                  <span>{l.perfil.nick}{l.perfil.shield && <Escudo />}</span>
                  <small>{l.dias} de {min} dias{l.dias > 0 && ` · média ${fmtMin(l.media)}`}</small>
                </span>
              </Cartao>
            ))}
          </div>
        </>
      )}

      <Cartao className="regras">
        <b>Como conta</b>
        <ul>
          <li>A média é só dos dias em que a pessoa registrou. Faltar um dia não piora a média, mas ele não conta como dia.</li>
          <li>Vitória é ser o primeiro a acordar no dia, com pelo menos duas pessoas registradas.</li>
          <li>Com o escudo ligado, sexta, sábado e domingo não contam nem a favor nem contra.</li>
          <li>Empate: mesma média no minuto, mesmos dias e mesmas vitórias. Antes disso, quem tem mais dias e depois mais vitórias fica na frente.</li>
        </ul>
      </Cartao>
    </main>
  );
}
