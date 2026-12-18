// Ícones do app a partir do sprite do sapo: fundo roxo, pixels grandes e nítidos. Uso: node scripts/gerar-icones.mjs
import sharp from "sharp";
import fs from "node:fs";

const sprite = fs.readFileSync("public/personagens/sapo-acordado.svg");
async function icone(tam, arquivo, margem) {
  const lado = Math.round(tam * (1 - margem * 2) / 32) * 32;
  const img = await sharp(sprite, { density: 72 * (lado / 32) }).resize(lado, lado, { kernel: "nearest" }).png().toBuffer();
  await sharp({ create: { width: tam, height: tam, channels: 4, background: "#352a57" } })
    .composite([{ input: img, gravity: "center" }]).png().toFile(arquivo);
}
await icone(192, "public/icon-192.png", 0.08);
await icone(512, "public/icon-512.png", 0.12);
await icone(180, "public/apple-touch-icon.png", 0.08);
fs.writeFileSync("public/icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges"><rect width="32" height="32" fill="#352a57"/><g transform="translate(2 2) scale(.875)">${fs.readFileSync("public/personagens/sapo-acordado.svg", "utf8").replace(/<svg[^>]*>|<\/svg>/g, "")}</g></svg>\n`);
console.log("ícones gerados");
