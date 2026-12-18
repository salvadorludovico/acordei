import { useEffect, useState } from "react";
import { sair, salvarPerfil, useDados } from "../lib/dados";
import { Escolha } from "../components/Escolha";
import { Cartao, Icone } from "../components/ui";

export function Perfil() {
  const { user, perfil } = useDados();
  const [nick, setNick] = useState(perfil?.nick ?? "");
  const [erro, setErro] = useState("");
  useEffect(() => { if (perfil) setNick(perfil.nick); }, [perfil?.nick]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!user || !perfil) return null;

  const salva = async (campos: Parameters<typeof salvarPerfil>[1]) => {
    setErro("");
    try { await salvarPerfil(user.uid, campos); } catch { setErro("Não foi possível salvar agora. Tente de novo."); }
  };
  const nickOk = nick.trim().length >= 2;

  return (
    <main className="tela">
      <header className="topo"><h1 className="px">Perfil</h1><p className="data">Usuário: {perfil.username}</p></header>

      <Cartao className="bloco">
        <label className="campo">Apelido
          <input value={nick} onChange={e => setNick(e.target.value)} maxLength={20} autoComplete="off" />
        </label>
        <button className="botao pequeno" disabled={!nickOk || nick.trim() === perfil.nick} onClick={() => salva({ nick: nick.trim() })}>Salvar apelido</button>
      </Cartao>

      <h2 className="titulo-secao">Personagem</h2>
      <Escolha valor={perfil.char} onChange={id => salva({ char: id })} />

      <Cartao className="bloco escudo-bloco">
        <div className="linha-escudo">
          <Icone nome="escudo" size={28} className="escudo" />
          <div>
            <b>Blindar sábado e domingo</b>
            <p className="sub">Com o escudo ligado, o que você registra de sábado e domingo não conta no ranking, nem a favor nem contra, e faltar nesses dias não pesa.</p>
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
