// Regras puras do Acordei: dia e hora de Brasília, janela de check-in, escudo de fim de semana e ranking.
// Sem Firebase aqui: tudo é função de dados, para testar sem rede (npm test). As regras do Firestore repetem a janela e o fuso.

export const TZ = "America/Sao_Paulo";

/** Janela em que o "Acordei!" vale, em minutos desde a meia-noite de Brasília: das 03:00 até antes das 13:00. */
export const JANELA = {
  inicio: Number(import.meta.env?.VITE_HORA_MIN ?? 3) * 60,
  fim: Number(import.meta.env?.VITE_HORA_MAX ?? 13) * 60
};
/** Tempo para desfazer o check-in de um toque sem querer. */
export const DESFAZER_MS = 5 * 60 * 1000;
/** Dias com check-in contado (fora os blindados) para entrar no ranking de cada período. */
export const MIN_DIAS: Record<Periodo, number> = { 7: 3, 30: 10 };
/** Dias que o app carrega do Firestore (o maior período do ranking, mais uma folga). */
export const DIAS_CARREGADOS = 35;

export type Periodo = 7 | 30;

export interface Perfil {
  uid: string;
  username: string;
  nick: string;
  char: string;
  shield: boolean;
}
export interface Checkin {
  uid: string;
  day: string; // AAAA-MM-DD em Brasília
  at: Date; // hora do servidor
}

const fmtDia = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const fmtHora = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

export const dayKey = (d: Date): string => fmtDia.format(d);

/** Minutos desde a meia-noite de Brasília, com os segundos como fração. */
export function minutosDoDia(d: Date): number {
  const p = Object.fromEntries(fmtHora.formatToParts(d).map(x => [x.type, x.value]));
  return Number(p.hour) * 60 + Number(p.minute) + Number(p.second) / 60;
}

export function fmtMin(m: number): string {
  const t = Math.round(m);
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

const utcNoon = (key: string) => new Date(`${key}T12:00:00Z`);
export const addDays = (key: string, n: number): string => new Date(utcNoon(key).getTime() + n * 86400000).toISOString().slice(0, 10);
/** 0 = domingo … 6 = sábado */
export const weekday = (key: string): number => utcNoon(key).getUTCDay();
/** Sexta, sábado e domingo: os dias que o escudo protege. */
export const isDiaBlindavel = (key: string): boolean => [5, 6, 0].includes(weekday(key));

export type EstadoJanela = "antes" | "aberta" | "depois";
export function estadoJanela(d: Date): EstadoJanela {
  const m = minutosDoDia(d);
  return m < JANELA.inicio ? "antes" : m >= JANELA.fim ? "depois" : "aberta";
}
export const horaJanela = (m: number): string => fmtMin(m);

/** O check-in de `p` no dia `day` entra nas contas dele? Não entra se o escudo está ligado e o dia é sexta a domingo. */
export const conta = (p: Pick<Perfil, "shield">, day: string): boolean => !(p.shield && isDiaBlindavel(day));

export interface Linha {
  perfil: Perfil;
  dias: number;
  media: number; // minutos, NaN sem dias
  vitorias: number;
  pos?: number;
  empate?: boolean;
}

/** Os `n` dias que acabam em `hoje` (hoje incluído), do mais antigo ao mais novo. */
export const diasDoPeriodo = (hoje: string, n: number): string[] => Array.from({ length: n }, (_, i) => addDays(hoje, i - (n - 1)));

/** Quem venceu cada dia: o check-in contado mais cedo, desde que haja pelo menos dois contados naquele dia. */
export function vencedoresPorDia(perfis: Perfil[], checkins: Checkin[], dias: string[]): Map<string, string> {
  const por = new Map(perfis.map(p => [p.uid, p]));
  const set = new Set(dias);
  const melhor = new Map<string, { uid: string; t: number }>();
  const contados = new Map<string, number>();
  for (const c of checkins) {
    const p = por.get(c.uid);
    if (!p || !set.has(c.day) || !conta(p, c.day)) continue;
    contados.set(c.day, (contados.get(c.day) ?? 0) + 1);
    const t = c.at.getTime();
    const atual = melhor.get(c.day);
    if (!atual || t < atual.t) melhor.set(c.day, { uid: c.uid, t });
  }
  const out = new Map<string, string>();
  for (const [day, m] of melhor) if ((contados.get(day) ?? 0) >= 2) out.set(day, m.uid);
  return out;
}

/** Soma uma linha por pessoa para o período. Dias sem check-in não pesam: a média é só dos dias contados. */
export function linhas(perfis: Perfil[], checkins: Checkin[], hoje: string, periodo: number): Linha[] {
  const dias = diasDoPeriodo(hoje, periodo);
  const set = new Set(dias);
  const venc = vencedoresPorDia(perfis, checkins, dias);
  const vit = new Map<string, number>();
  for (const uid of venc.values()) vit.set(uid, (vit.get(uid) ?? 0) + 1);
  return perfis.map(perfil => {
    const meus = checkins.filter(c => c.uid === perfil.uid && set.has(c.day) && conta(perfil, c.day));
    const media = meus.length ? meus.reduce((s, c) => s + minutosDoDia(c.at), 0) / meus.length : NaN;
    return { perfil, dias: meus.length, media, vitorias: vit.get(perfil.uid) ?? 0 };
  });
}

/** Ranking de um período: quem tem o mínimo de dias entra, em ordem de média (a hora mostrada na tela); os demais ficam à parte. */
export function ranking(perfis: Perfil[], checkins: Checkin[], hoje: string, periodo: Periodo): { ranqueados: Linha[]; fora: Linha[] } {
  const todas = linhas(perfis, checkins, hoje, periodo);
  const min = MIN_DIAS[periodo];
  const arred = (l: Linha) => Math.round(l.media);
  const ranqueados = todas
    .filter(l => l.dias >= min)
    .sort((a, b) => arred(a) - arred(b) || b.dias - a.dias || b.vitorias - a.vitorias || a.perfil.nick.localeCompare(b.perfil.nick, "pt-BR"));
  const igual = (a: Linha, b: Linha) => arred(a) === arred(b) && a.dias === b.dias && a.vitorias === b.vitorias;
  ranqueados.forEach((l, i) => {
    l.pos = i > 0 && igual(ranqueados[i - 1], l) ? ranqueados[i - 1].pos : i + 1;
  });
  ranqueados.forEach((l, i) => {
    l.empate = (i > 0 && igual(ranqueados[i - 1], l)) || (i < ranqueados.length - 1 && igual(l, ranqueados[i + 1]));
  });
  const fora = todas.filter(l => l.dias < min).sort((a, b) => b.dias - a.dias || a.perfil.nick.localeCompare(b.perfil.nick, "pt-BR"));
  return { ranqueados, fora };
}

export const NOMES_DIA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const rotuloDia = (key: string): string => `${NOMES_DIA[weekday(key)]} ${key.slice(8, 10)}/${key.slice(5, 7)}`;

/** Usuário: 3 a 20 caracteres, a-z 0-9 _ . (minúsculo). O e-mail do Firebase Auth é <usuario>@acordei.local. */
export const USUARIO_RE = /^[a-z0-9_.]{3,20}$/;
export const normalizaUsuario = (s: string): string => s.trim().toLowerCase();
export const emailDe = (usuario: string): string => `${usuario}@acordei.local`;
