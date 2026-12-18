import { useEffect, useState } from "react";
import { sair, salvarMeta, salvarPerfil, useDados } from "../lib/dados";
import { FAIXAS_META, META, bonusMeta, fmtMin, metaDoDia } from "../lib/dominio";
import { ContadorOuro } from "../components/Ouro";
import { Escolha } from "../components/Escolha";
import { Cartao, Icone } from "../components/ui";

export function Perfil() {
  const { user, perfil, metas, hoje } = useDados();
  const [meta, setMeta] = useState<number | null>(null);
  const [nick, setNick] = useState(perfil?.nick ?? "");
  const [erro, setErro] = useState("");
  useEffect(() => { if (perfil) setNick(perfil.nick); }, [perfil?.nick]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!user || !perfil) return null;

  const salva = async (campos: Parameters<typeof salvarPerfil>[1]) => {
    setErro("");
    try { await salvarPerfil(user.uid, campos); } catch { setErro("Não foi possível salvar agora. Tente de novo."); }
  };
  const nickOk = nick.trim().length >= 2;

  // A meta de hoje, e a que já está marcada para amanhã (a mais recente de todas), se for outra.
  const minhas = metas.filter(m => m.uid === user.uid).sort((a, b) => (a.desde < b.desde ? 1 : -1));
  const vigente = metaDoDia(metas, user.uid, hoje);
  const proxima = minhas[0] && minhas[0].desde > hoje ? minhas[0].min : null;
  const guardada = proxima ?? vigente;
  const escolha = meta ?? guardada ?? META.padrao;
  const muda = (d: number) => setMeta(Math.min(META.max, Math.max(META.min, escolha + d)));
  const salvaMeta = async () => {
    setErro("");
    try { await salvarMeta(user.uid, hoje, escolha); setMeta(null); } catch { setErro("Não foi possível salvar a meta agora. Tente de novo."); }
  };

  return (
    <main className="tela">
      <header className="topo"><div><h1 className="px">Perfil</h1><p className="data">Usuário: {perfil.username}</p></div><ContadorOuro /></header>

      <Cartao className="bloco">
        <label className="campo">Apelido
          <input value={nick} onChange={e => setNick(e.target.value)} maxLength={20} autoComplete="off" />
        </label>
        <button className="botao pequeno" disabled={!nickOk || nick.trim() === perfil.nick} onClick={() => salva({ nick: nick.trim() })}>Salvar apelido</button>
      </Cartao>

      <h2 className="titulo-secao">Personagem</h2>
      <Escolha valor={perfil.char} onChange={id => salva({ char: id })} />

      <Cartao className="bloco meta-bloco">
        <b>Meta de acordar</b>
        <p className="sub">Registrando até a hora da meta, você ganha ouro de bônus. Quanto mais cedo a meta, maior o bônus.</p>
        <div className="seletor-hora">
          <button type="button" className="passo" aria-label="Meta 15 minutos mais cedo" disabled={escolha <= META.min} onClick={() => muda(-META.passo)}>−</button>
          <output className="hora" aria-live="polite">{fmtMin(escolha)}</output>
          <button type="button" className="passo" aria-label="Meta 15 minutos mais tarde" disabled={escolha >= META.max} onClick={() => muda(META.passo)}>+</button>
        </div>
        <div className="faixas-meta">
          {FAIXAS_META.map(f => (
            <div key={f.rotulo} className={`faixa-meta ${bonusMeta(escolha) === f.bonus ? "on" : ""}`}><span>{f.rotulo}</span><b>+{f.bonus}</b></div>
          ))}
        </div>
        <button className="botao pequeno" disabled={escolha === guardada} onClick={salvaMeta}>Salvar meta</button>
        <p className="sub">
          {vigente === null && proxima === null && "Você ainda não tem meta. "}
          {vigente !== null && <>Meta de hoje: <b>{fmtMin(vigente)}</b>. </>}
          {proxima !== null && proxima !== vigente && <>A partir de amanhã: <b>{fmtMin(proxima)}</b>. </>}
          Mudar a meta vale a partir de amanhã, e os dias passados ficam com a meta que você tinha.
        </p>
      </Cartao>

      <Cartao className="bloco escudo-bloco">
        <div className="linha-escudo">
          <Icone nome="escudo" size={28} className="escudo" />
          <div>
            <b>Blindar sábado e domingo</b>
            <p className="sub">Com o escudo ligado, o que você registra de sábado e domingo não conta no ranking, nem a favor nem contra, e faltar nesses dias não pesa. O ouro desses dias continua valendo.</p>
          </div>
        </div>
        <button role="switch" aria-checked={perfil.shield} className={`chave ${perfil.shield ? "on" : ""}`} onClick={() => salva({ shield: !perfil.shield })}>
          <span>{perfil.shield ? "Escudo ligado" : "Escudo desligado"}</span><i />
        </button>
      </Cartao>

      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="botao sec" onClick={() => sair()}>Sair</button>
    </main>
  );
}
