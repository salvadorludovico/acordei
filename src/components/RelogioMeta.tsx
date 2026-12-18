import { useRef, useState } from "react";
import { META, fmtMin, parseHora } from "../lib/dominio";
import { Folha } from "./Ouro";

const C = 120, R_NUM = 80, R_FACE = 108;
const pos = (i: number, r: number) => ({ x: C + r * Math.sin((i * Math.PI) / 6), y: C - r * Math.cos((i * Math.PI) / 6) });

/** Relógio de madeira: arraste o ponteiro para escolher a hora e depois os minutos (de 5 em 5). Digitar também vale. */
export function RelogioMeta({ valor, onConfirmar, onFechar }: { valor: number; onConfirmar: (min: number) => void; onFechar: () => void }) {
  const [min, setMin] = useState(valor);
  const [fase, setFase] = useState<"hora" | "min">("hora");
  const [texto, setTexto] = useState(fmtMin(valor));
  const [invalido, setInvalido] = useState(false);
  const arrastando = useRef(false);
  const h = Math.floor(min / 60), m = min % 60;

  const poe = (novo: number) => { setMin(novo); setTexto(fmtMin(novo)); setInvalido(false); };
  const doToque = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const graus = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    if (fase === "hora") {
      let novaH = Math.round(graus / 30) % 12 || 12;
      if (novaH < META.min / 60) novaH = novaH <= 2 ? 12 : META.min / 60; // 1 e 2 ficam perto do 12; 3 vai para o 4
      poe(novaH === META.max / 60 ? META.max : novaH * 60 + m);
    } else if (h * 60 < META.max) poe(h * 60 + (Math.round(graus / 30) % 12) * 5);
  };
  const solta = () => { if (arrastando.current && fase === "hora" && h * 60 < META.max) setFase("min"); arrastando.current = false; };

  const digita = (t: string) => {
    setTexto(t);
    const v = parseHora(t);
    setInvalido(v === null);
    if (v !== null) setMin(v);
  };

  const indice = fase === "hora" ? h % 12 : m / 5;
  const ponta = pos(indice, R_NUM);
  const marcas = Array.from({ length: 12 }, (_, i) => i);

  return (
    <Folha titulo="Hora da meta" onFechar={onFechar}>
      <div className="relogio-topo">
        <input className={`relogio-texto ${invalido ? "invalido" : ""}`} inputMode="numeric" autoComplete="off" maxLength={5} aria-label="Hora da meta" aria-invalid={invalido} value={texto} onChange={e => digita(e.target.value)} onFocus={e => e.target.select()} />
        <div className="relogio-fases" role="tablist">
          <button role="tab" aria-selected={fase === "hora"} className={fase === "hora" ? "on" : ""} onClick={() => setFase("hora")}>Hora</button>
          <button role="tab" aria-selected={fase === "min"} className={fase === "min" ? "on" : ""} onClick={() => setFase("min")}>Min</button>
        </div>
      </div>
      <svg className="relogio" viewBox="0 0 240 240" role="img" aria-label={`Relógio, marcando ${fmtMin(min)}`} shapeRendering="crispEdges"
        onPointerDown={e => { arrastando.current = true; e.currentTarget.setPointerCapture(e.pointerId); doToque(e); }}
        onPointerMove={e => { if (arrastando.current) doToque(e); }}
        onPointerUp={solta} onPointerCancel={() => { arrastando.current = false; }}>
        <circle cx={C} cy={C} r={R_FACE + 5} fill="#6b4426" stroke="#0c0709" strokeWidth="6" />
        <circle cx={C} cy={C} r={R_FACE - 4} fill="#3b2c22" stroke="#0c0709" strokeWidth="4" />
        <line x1={C} y1={C} x2={ponta.x} y2={ponta.y} stroke="#ffc94d" strokeWidth="6" strokeLinecap="square" />
        <rect x={C - 6} y={C - 6} width="12" height="12" fill="#ffc94d" stroke="#0c0709" strokeWidth="3" />
        <rect x={ponta.x - 17} y={ponta.y - 17} width="34" height="34" rx="6" fill="#ffc94d" stroke="#0c0709" strokeWidth="3" />
        {marcas.map(i => {
          const p = pos(i, R_NUM);
          const rotulo = fase === "hora" ? String(i || 12) : String(i * 5).padStart(2, "0");
          const fora = fase === "hora" && (i || 12) < META.min / 60 && i !== 0;
          return <text key={i} x={p.x} y={p.y + 4} textAnchor="middle" fontFamily="'Press Start 2P', monospace" fontSize="11" fill={i === indice ? "#2a1604" : fora ? "#7a6a52" : "#f6ead0"} pointerEvents="none">{rotulo}</text>;
        })}
      </svg>
      <div className="relogio-acoes">
        <button type="button" className="botao sec" onClick={onFechar}>Cancelar</button>
        <button type="button" className="botao" disabled={invalido} onClick={() => onConfirmar(min)}>Ok</button>
      </div>
    </Folha>
  );
}
