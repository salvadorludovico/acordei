import { useState } from "react";
import { comprar, useDados } from "../lib/dados";
import { CATALOGO, fmtMin, itemDe, minutosDoDia, saldoOuro, dayKey, rotuloDia, type Item } from "../lib/dominio";
import { Cartao, Icone, Moeda, Sprite, Titulo } from "../components/ui";
import { ContadorOuro, Folha } from "../components/Ouro";

export function Mercador() {
  const { user, perfil, perfis, checkins, metas, compras, hoje } = useDados();
  const [escolhido, setEscolhido] = useState<Item | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  if (!user || !perfil) return null;

  const saldo = saldoOuro(user.uid, checkins, metas, compras);
  const por = new Map(perfis.map(p => [p.uid, p]));

  async function confirmar() {
    if (!escolhido) return;
    // O saldo é conferido aqui (as regras do Firestore não somam ouro): ver docs/decisoes.md.
    if (saldo < escolhido.preco) return setErro("Ouro insuficiente.");
    setOcupado(true); setErro("");
    try { await comprar(user!.uid, escolhido.id); setAviso(`${escolhido.nome} comprada! Avise a turma.`); setEscolhido(null); }
    catch { setErro("Não foi possível comprar agora. Tente de novo."); }
    finally { setOcupado(false); }
  }

  return (
    <main className="tela">
      <header className="topo">
        <div><h1 className="px">Mercador</h1><p className="data">Ouro por diversão</p></div>
        <ContadorOuro />
      </header>

      <div className="barraca" aria-hidden="true">
        <div className="toldo" />
        <div className="balcao"><Sprite char="goblin" pose="acordado" size={96} /></div>
      </div>
      <Cartao destaque className="fala"><p>Psiu, {perfil.nick}! Ouro bom a essa hora? Tenho mercadoria rara, mas não faço fiado.</p></Cartao>

      <Titulo>Na prateleira</Titulo>
      {CATALOGO.map(item => {
        const falta = item.preco - saldo;
        return (
          <Cartao key={item.id} className="item">
            <div className="item-topo">
              <span className="item-selo"><Icone nome="chapeu" size={28} /></span>
              <div><b>{item.nome}</b><p className="sub">{item.texto}</p></div>
            </div>
            <div className="item-base">
              <span className="ficha-ouro grande"><Moeda size={26} />{item.preco}</span>
              <button type="button" className="botao pequeno" disabled={falta > 0} onClick={() => { setErro(""); setAviso(""); setEscolhido(item); }}>Comprar</button>
            </div>
            {falta > 0 && <p className="sub">Faltam {falta} de ouro. Seu saldo é {saldo}.</p>}
          </Cartao>
        );
      })}
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}

      <Titulo>Compras recentes</Titulo>
      {compras.length === 0 && <p className="vazio">Ninguém comprou nada ainda. Quem será o primeiro?</p>}
      <div className="lista">
        {compras.slice(0, 10).map(c => {
          const p = por.get(c.uid);
          const dia = dayKey(c.at);
          return (
            <Cartao key={c.id} className="linha">
              <Sprite char={p?.char ?? "sapo"} pose="acordado" size={40} />
              <span className="nome"><span>{p?.nick ?? "Alguém"} comprou {itemDe(c.item)?.nome ?? c.item}</span><small>{dia === hoje ? "hoje" : rotuloDia(dia)}, {fmtMin(minutosDoDia(c.at))}</small></span>
            </Cartao>
          );
        })}
      </div>

      {escolhido && (
        <Folha titulo="Confirmar compra" onFechar={() => !ocupado && setEscolhido(null)}>
          <h3 className="px pequeno">Confirmar compra</h3>
          <p>Gastar <b>{escolhido.preco} de ouro</b> em <b>{escolhido.nome}</b>? Depois de comprar, não dá para desfazer.</p>
          <p className="sub">Seu saldo vai de {saldo} para {saldo - escolhido.preco}.</p>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button type="button" className="botao" disabled={ocupado || saldo < escolhido.preco} onClick={confirmar}>{ocupado ? "Comprando..." : "Comprar"}</button>
          <button type="button" className="botao sec" disabled={ocupado} onClick={() => setEscolhido(null)}>Cancelar</button>
        </Folha>
      )}
    </main>
  );
}
