// Junta as regras do Acordei às de outro app que divide o mesmo projeto Firebase (hoje, o LastSet), porque o Firestore tem um conjunto de regras por banco.
// Uso: node scripts/mesclar-regras.mjs <regras-do-outro-app.rules> [--gravar]
//   sem --gravar: escreve o resultado na saída; com --gravar: troca o conteúdo do próprio arquivo.
// Se o arquivo já tem o bloco do Acordei, ele é substituído (é assim que se ressincroniza depois de mudar as regras daqui). Passo a passo em docs/firebase.md.
import fs from "node:fs";

const MARCA = "    // ===== Acordei (repositório salvadorludovico/acordei, firestore.rules) =====";
const alvo = process.argv[2];
let outro = fs.readFileSync(alvo, "utf8");
const meu = fs.readFileSync("firestore.rules", "utf8");
const corpo = (t) => t.slice(t.indexOf("{", t.indexOf("/documents", t.indexOf("match /databases/"))) + 1, t.lastIndexOf("}", t.lastIndexOf("}") - 1));
const ini = outro.indexOf(MARCA);
if (ini >= 0) outro = `${outro.slice(0, ini).trimEnd()}\n  }\n}\n`;
else if (outro.includes("acordei_checkins")) { console.error("Essas regras têm as coleções do Acordei fora do bloco marcado. Tire-as à mão antes."); process.exit(1); }
const fim = outro.lastIndexOf("}", outro.lastIndexOf("}") - 1);
const aviso = [
  "    // NÃO edite este bloco aqui: a fonte é o firestore.rules do repositório do Acordei. Mudou lá? Ressincronize, no repositório do Acordei:",
  "    //   node scripts/mesclar-regras.mjs <caminho>/firestore.rules --gravar",
  "    // (o script troca este bloco pelo atual). Sem isso, a publicação automática do LastSet apaga ou desatualiza as regras do Acordei."
].join("\n");
const saida = `${outro.slice(0, fim).trimEnd()}\n\n${MARCA}\n${aviso}${corpo(meu).trimEnd()}\n  }\n}\n`;
if (process.argv.includes("--gravar")) fs.writeFileSync(alvo, saida); else process.stdout.write(saida);
