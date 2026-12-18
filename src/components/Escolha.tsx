import { PERSONAGENS } from "../lib/personagens";
import { Sprite } from "./ui";

/** Seletor de personagem (cartões 2x2). Usado na primeira entrada e no perfil. */
export function Escolha({ valor, onChange }: { valor: string; onChange: (id: string) => void }) {
  return (
    <div className="escolha" role="radiogroup" aria-label="Personagem">
      {PERSONAGENS.map(p => (
        <button key={p.id} type="button" role="radio" aria-checked={valor === p.id} className={`opcao ${valor === p.id ? "marcada" : ""}`} onClick={() => onChange(p.id)}>
          <Sprite char={p.id} pose={valor === p.id ? "acordado" : "idle"} size={84} />
          <b>{p.nome}</b>
          <small>{p.frase}</small>
        </button>
      ))}
    </div>
  );
}
