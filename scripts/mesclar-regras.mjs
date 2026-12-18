// Junta as regras do Acordei às de outro app que divide o mesmo projeto Firebase (hoje, o LastSet), porque o Firestore tem um conjunto de regras por banco.
// Uso: node scripts/mesclar-regras.mjs <regras-do-outro-app.rules> > mescladas.rules
// Depois: copie para uma pasta com firebase.json e rode `firebase deploy --only firestore:rules --project <projeto>`. Passo a passo em docs/firebase.md.
import fs from "node:fs";

const outro = fs.readFileSync(process.argv[2], "utf8");
const meu = fs.readFileSync("firestore.rules", "utf8");
const corpo = (t) => t.slice(t.indexOf("{", t.indexOf("match /databases/{database}/documents")) + 1, t.lastIndexOf("}", t.lastIndexOf("}") - 1));
if (outro.includes("acordei_checkins")) { console.error("Essas regras já têm o Acordei."); process.exit(1); }
const fim = outro.lastIndexOf("}", outro.lastIndexOf("}") - 1);
process.stdout.write(`${outro.slice(0, fim).trimEnd()}\n\n    // ===== Acordei (repositório salvadorludovico/acordei, firestore.rules) =====${corpo(meu).trimEnd()}\n  }\n}\n`);
