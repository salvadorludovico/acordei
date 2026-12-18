import { useEffect, useState, type ReactNode } from "react";
import { useDados } from "../lib/dados";
import { FAIXAS_META, fmtMin, ouroDosDias, saldoOuro, sequenciaMeta } from "../lib/dominio";
import { irPara } from "../lib/route";
import { Chama, Moeda } from "./ui";

/** Folha que sobe de baixo da tela. Fecha no fundo escuro e no Esc. */
export function Folha({ titulo, onFechar, children }: { titulo: string; onFechar: () => void; children: ReactNode }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") onFechar(); };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [onFechar]);
  return (
    <div className="folha-fundo" onClick={onFechar}>
      <div className="folha" role="dialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}>
        <div className="folha-grip" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

/** Saldo de ouro e sequência de metas, no topo das telas. Tocar abre a folha com o ouro de hoje, as regras e o caminho para o histórico. */
export function ContadorOuro() {
  const { user, perfil, checkins, metas, compras, hoje } = useDados();
  const [aberta, setAberta] = useState(false);
  if (!user || !perfil) return null;
  const saldo = saldoOuro(user.uid, checkins, metas, compras);
  const seq = sequenciaMeta(perfil, checkins, metas, hoje);
  return (
    <>
      <button type="button" className="fichas-ouro" onClick={() => setAberta(true)} aria-label={`${saldo} de ouro${seq > 0 ? `, ${seq} ${seq === 1 ? "dia" : "dias"} de meta cumprida` : ""}. Abrir detalhes`}>
        <span className="ficha-ouro"><Moeda size={20} />{saldo}</span>
        {seq > 0 && <span className="ficha-ouro chama"><Chama size={16} />{seq}</span>}
      </button>
      {aberta && <FolhaOuro onFechar={() => setAberta(false)} seq={seq} />}
    </>
  );
}

function FolhaOuro({ onFechar, seq }: { onFechar: () => void; seq: number }) {
  const { user, checkins, metas, compras, hoje } = useDados();
  if (!user) return null;
  const saldo = saldoOuro(user.uid, checkins, metas, compras);
  const hojeOuro = ouroDosDias(user.uid, checkins, metas).find(d => d.day === hoje);
  return (
    <Folha titulo="Ouro" onFechar={onFechar}>
      <div className="folha-topo">
        <span className="ficha-ouro grande"><Moeda size={30} />{saldo} de ouro</span>
        {seq > 0 && <span className="ficha-ouro grande chama"><Chama size={22} />{seq} {seq === 1 ? "dia" : "dias"}</span>}
      </div>

      <h3 className="titulo-secao">Ouro de hoje</h3>
      {hojeOuro ? (
        <div className="ouro-lista">
          <div className="ouro-lin"><span>Acordei!<small>Seu registro de hoje</small></span><span className="mais">+{hojeOuro.checkin}</span></div>
          <div className="ouro-lin"><span>{hojeOuro.depois === 1 ? "1 pessoa acordou depois de você" : `${hojeOuro.depois} pessoas acordaram depois de você`}<small>Sobe quando mais gente acordar</small></span><span className="mais">+{hojeOuro.depois}</span></div>
          <div className="ouro-lin">
            <span>{hojeOuro.meta === null ? "Sem meta" : hojeOuro.bateu ? `Meta das ${fmtMin(hojeOuro.meta)} cumprida` : `Meta das ${fmtMin(hojeOuro.meta)} não cumprida`}<small>{hojeOuro.meta === null ? "Defina uma meta no Perfil" : "Registrar até a hora da meta rende bônus"}</small></span>
            <span className={`mais ${hojeOuro.bonus ? "" : "zero"}`}>+{hojeOuro.bonus}</span>
          </div>
          <div className="ouro-lin total"><span><b>Total de hoje</b></span><span className="mais">+{hojeOuro.total}</span></div>
        </div>
      ) : <p className="sub">Você ainda não acordou hoje. Registre o Acordei! para ganhar ouro.</p>}

      <button type="button" className="botao sec" onClick={() => { onFechar(); irPara("#/ouro"); }}>Ver histórico</button>

      <h3 className="titulo-secao">Como ganhar ouro</h3>
      <ul className="regras-ouro">
        <li><b>+1</b> por dia em que você registra o Acordei!.</li>
        <li><b>+1</b> por cada pessoa que registrou depois de você no mesmo dia. Quem não registrou não conta.</li>
        <li>
          <b>Bônus da meta</b>, se você registrar até a hora dela: {FAIXAS_META.slice(0, 3).map(f => `+${f.bonus} para meta de ${f.rotulo}`).join(", ")}. Meta de {FAIXAS_META[3].rotulo} não rende bônus. A meta se define no Perfil e vale a partir do dia seguinte.
        </li>
        <li>A chama ao lado do ouro é a sequência de dias com a meta cumprida. Sábado e domingo blindados não quebram nem somam.</li>
        <li>O ouro é refeito com todos os registros, então vale desde o primeiro dia. Dias blindados pelo escudo rendem ouro: o escudo só protege o ranking.</li>
        <li>Gaste o ouro no Mercador.</li>
      </ul>
      <button type="button" className="link" onClick={onFechar}>Fechar</button>
    </Folha>
  );
}
