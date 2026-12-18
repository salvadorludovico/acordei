// Teste das regras puras (npm test). Sem dependências: node --experimental-strip-types.
import assert from "node:assert/strict";
import { dayKey, minutosDoDia, fmtMin, addDays, weekday, isDiaBlindavel, estadoJanela, ranking, vencedoresPorDia, linhas, normalizaUsuario, USUARIO_RE, type Perfil, type Checkin } from "../src/lib/dominio.ts";

let n = 0;
const t = (nome: string, f: () => void) => { f(); n++; console.log("ok", nome); };

// 2026-12-18 é sexta. 09:30 UTC = 06:30 em Brasília.
const em = (dia: string, hm: string) => new Date(`${dia}T${String(Number(hm.slice(0, 2)) + 3).padStart(2, "0")}:${hm.slice(3)}:00Z`);

t("dia e hora em Brasília", () => {
  assert.equal(dayKey(new Date("2026-12-18T02:59:00Z")), "2026-12-17"); // 23:59 do dia 17
  assert.equal(dayKey(new Date("2026-12-18T03:00:00Z")), "2026-12-18");
  assert.equal(fmtMin(minutosDoDia(new Date("2026-12-18T09:30:00Z"))), "06:30");
});
t("dias da semana", () => {
  assert.equal(weekday("2026-12-18"), 5);
  assert.deepEqual(["2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"].map(isDiaBlindavel), [false, false, true, true, false]);
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});
t("janela de check-in", () => {
  assert.equal(estadoJanela(em("2026-12-18", "02:59")), "antes");
  assert.equal(estadoJanela(em("2026-12-18", "03:00")), "aberta");
  assert.equal(estadoJanela(em("2026-12-18", "12:59")), "aberta");
  assert.equal(estadoJanela(em("2026-12-18", "13:00")), "depois");
});

const P = (uid: string, shield = false): Perfil => ({ uid, username: uid, nick: uid, char: "sapo", shield });
const C = (uid: string, day: string, hm: string): Checkin => ({ uid, day, at: em(day, hm) });
const HOJE = "2026-12-21"; // segunda; últimos 7 dias: 15 (ter) a 21 (seg)

t("média só dos dias com check-in, sem mínimo de dias, e vitórias", () => {
  const perfis = [P("ana"), P("bia"), P("caio")];
  const cs = [
    C("ana", "2026-12-21", "06:00"), C("ana", "2026-12-17", "06:30"), C("ana", "2026-12-16", "07:00"),
    C("bia", "2026-12-21", "05:00"), C("bia", "2026-12-17", "08:00"), C("bia", "2026-12-16", "08:00"),
    C("caio", "2026-12-21", "04:00"), C("caio", "2026-12-17", "04:00")
  ];
  const { ranqueados, fora } = ranking(perfis, cs, HOJE, 7);
  assert.deepEqual(ranqueados.map(l => l.perfil.uid), ["caio", "ana", "bia"]); // caio 04:00 (2 dias), ana 06:30, bia 07:00
  assert.equal(fmtMin(ranqueados[1].media), "06:30");
  assert.equal(fmtMin(ranqueados[2].media), "07:00");
  assert.deepEqual(ranqueados.map(l => l.dias), [2, 3, 3]); // a contagem de dias vem junto
  assert.deepEqual(fora, []);
  const v = Object.fromEntries(ranqueados.map(l => [l.perfil.uid, l.vitorias]));
  assert.deepEqual(v, { caio: 2, ana: 1, bia: 0 });
});
t("vitória exige dois contados no dia", () => {
  const perfis = [P("ana"), P("bia")];
  const dias = ["2026-12-21", "2026-12-20"];
  const cs = [C("ana", "2026-12-21", "06:00"), C("bia", "2026-12-21", "05:00"), C("ana", "2026-12-20", "04:00")];
  const venc = vencedoresPorDia(perfis, cs, dias);
  assert.equal(venc.get("2026-12-21"), "bia");
  assert.equal(venc.has("2026-12-20"), false); // sozinha no dia: sem vitória
});
t("escudo: sábado e domingo não contam, nem a favor nem contra", () => {
  const perfis = [P("ana", true), P("bia")];
  const cs = [
    C("ana", "2026-12-21", "06:00"), C("ana", "2026-12-18", "10:00"), C("ana", "2026-12-19", "11:00"), C("ana", "2026-12-20", "12:00"),
    C("bia", "2026-12-18", "05:00"), C("bia", "2026-12-21", "07:00")
  ];
  const l = linhas(perfis, cs, HOJE, 7);
  assert.equal(l[0].dias, 2); // sexta e segunda; sábado e domingo ficam de fora
  assert.equal(fmtMin(l[0].media), "08:00"); // 10h da sexta e 06h da segunda; os 11h e 12h do fim de semana não pioram a média
  assert.equal(l[1].dias, 2);
  const venc = vencedoresPorDia(perfis, cs, ["2026-12-18", "2026-12-19", "2026-12-21"]);
  assert.equal(venc.get("2026-12-18"), "bia"); // sexta conta para os dois
  assert.equal(venc.get("2026-12-19"), undefined); // sábado ninguém contava
  assert.equal(venc.get("2026-12-21"), "ana");
});
t("empate: mesma média, dias e vitórias", () => {
  const perfis = [P("ana"), P("bia"), P("caio")];
  const ds = ["2026-12-21", "2026-12-17", "2026-12-16", "2026-12-15"];
  const cs: Checkin[] = [];
  ds.forEach((d, i) => { cs.push(C("ana", d, i % 2 ? "07:00" : "06:00"), C("bia", d, i % 2 ? "06:00" : "07:00"), C("caio", d, "08:00")); });
  const { ranqueados } = ranking(perfis, cs, HOJE, 7);
  assert.deepEqual(ranqueados.map(l => [l.perfil.uid, l.pos, l.empate]), [["ana", 1, true], ["bia", 1, true], ["caio", 3, false]]);
});
t("quem não registrou no período fica fora, e quem tem 1 dia entra", () => {
  const { ranqueados, fora } = ranking([P("ana"), P("bia")], [C("ana", "2026-12-21", "06:00")], HOJE, 7);
  assert.deepEqual(ranqueados.map(l => [l.perfil.uid, l.dias]), [["ana", 1]]);
  assert.deepEqual(fora.map(l => l.perfil.uid), ["bia"]);
});
t("checkins fora do período não entram", () => {
  const l = linhas([P("ana")], [C("ana", "2026-12-10", "06:00"), C("ana", "2026-12-21", "06:00")], HOJE, 7);
  assert.equal(l[0].dias, 1);
});
t("usuário", () => {
  assert.equal(normalizaUsuario("  Ana.Silva "), "ana.silva");
  assert.ok(USUARIO_RE.test("ana_1"));
  assert.ok(!USUARIO_RE.test("an"));
  assert.ok(!USUARIO_RE.test("ana@x"));
  assert.ok(!USUARIO_RE.test("Ana"));
});
console.log(`${n} grupos de teste passaram`);
