import type { ReactNode } from "react";
import { spriteUrl, type Pose } from "../lib/personagens";

const GRADES = {
  sol: [".....x.....", ".x...x...x.", "..x.....x..", "...xxxxx...", "x..xxxxx..x", "x.xxxxxxx.x", "x..xxxxx..x", "...xxxxx...", "..x.....x..", ".x...x...x.", ".....x....."],
  trofeu: [".xxxxxxxxx.", "xxxxxxxxxxx", "x.xxxxxxx.x", "x.xxxxxxx.x", ".xxxxxxxxx.", "..xxxxxxx..", "...xxxxx...", "....xxx....", "....xxx....", "...xxxxx...", "..xxxxxxx.."],
  calendario: ["..x.....x..", "xxxxxxxxxxx", "x.........x", "xxxxxxxxxxx", "x.x.x.x.x.x", "x.........x", "x.x.x.x.x.x", "x.........x", "x.x.x.x.x.x", "x.........x", "xxxxxxxxxxx"],
  pessoa: ["...xxxxx...", "..xxxxxxx..", "..xxxxxxx..", "..xxxxxxx..", "...xxxxx...", ".....x.....", ".xxxxxxxxx.", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx"],
  escudo: ["xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", ".xxxxxxxxx.", ".xxxxxxxxx.", "..xxxxxxx..", "...xxxxx...", "....xxx....", ".....x....."],
  coroa: ["x....x....x", "xx..xxx..xx", "xxx.xxx.xxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "...........", "...........", "...........", "..........."]
} as const;
export type NomeIcone = keyof typeof GRADES;

export function Icone({ nome, size = 20, className = "", title }: { nome: NomeIcone; size?: number; className?: string; title?: string }) {
  const g = GRADES[nome];
  return (
    <svg className={`icone ${className}`} width={size} height={size} viewBox="0 0 11 11" shapeRendering="crispEdges" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      {g.flatMap((linha, y) => [...linha].map((c, x) => (c === "x" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)))}
    </svg>
  );
}

export function Sprite({ char, pose = "idle", size = 56, className = "" }: { char: string; pose?: Pose; size?: number; className?: string }) {
  return <img className={`sprite ${className}`} src={spriteUrl(char, pose)} width={size} height={size} alt="" draggable={false} />;
}

export function Escudo({ className = "" }: { className?: string }) {
  return <Icone nome="escudo" size={14} className={`escudo ${className}`} title="Fim de semana blindado" />;
}

export function Cartao({ children, className = "", onClick, destaque }: { children: ReactNode; className?: string; onClick?: () => void; destaque?: boolean }) {
  const cls = `cartao ${destaque ? "destaque" : ""} ${onClick ? "clicavel" : ""} ${className}`;
  return onClick ? <button type="button" className={cls} onClick={onClick}>{children}</button> : <div className={cls}>{children}</div>;
}

export function Titulo({ children }: { children: ReactNode }) {
  return <h2 className="titulo-secao">{children}</h2>;
}
