import { useState } from "react";
import { criarPerfil, sair, useDados } from "../lib/dados";
import { PERSONAGENS } from "../lib/personagens";
import { Escolha } from "../components/Escolha";

export function Onboarding() {
  const { user } = useDados();
  const usuario = user?.email?.split("@")[0] ?? "";
  const [nick, setNick] = useState("");
  const [char, setChar] = useState(PERSONAGENS[0].id);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const nickOk = nick.trim().length >= 2;

  async function salvar() {
    if (!user || !nickOk) return;
    setOcupado(true); setErro("");
    try { await criarPerfil(user.uid, usuario, nick.trim(), char); }
    catch { setErro("Não foi possível salvar agora. Tente de novo."); setOcupado(false); }
  }

  return (
    <main className="tela">
      <h1 className="px">Quem é você?</h1>
      <p className="sub">Escolha como você aparece para os amigos. Dá para mudar depois no perfil.</p>
      <label className="campo">Apelido
        <input value={nick} onChange={e => setNick(e.target.value)} maxLength={20} placeholder="ex.: Salva" autoComplete="off" />
      </label>
      <Escolha valor={char} onChange={setChar} />
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="botao" disabled={!nickOk || ocupado} onClick={salvar}>{ocupado ? "Salvando..." : "Começar"}</button>
      <button className="link" onClick={() => sair()}>Entrar com outro usuário</button>
    </main>
  );
}
