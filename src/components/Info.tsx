import { useState, type ReactNode } from "react";
import { Icone } from "./ui";
import { Folha } from "./Ouro";

/** Botão ⓘ que abre uma folha com a regra, para a tela principal ficar só com o essencial. */
export function Info({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <button type="button" className="info" onClick={() => setAberta(true)} aria-label={titulo}><Icone nome="info" size={20} /></button>
      {aberta && (
        <Folha titulo={titulo} onFechar={() => setAberta(false)}>
          <h3 className="px pequeno">{titulo}</h3>
          {children}
          <button type="button" className="link" onClick={() => setAberta(false)}>Fechar</button>
        </Folha>
      )}
    </>
  );
}
