export type Pose = "idle" | "dormindo" | "acordado";
export interface Personagem {
  id: string;
  nome: string;
  frase: string;
}
// Os ids são os mesmos de public/personagens/<id>-<pose>.svg e da lista em firestore.rules.
export const PERSONAGENS: Personagem[] = [
  { id: "louva", nome: "Louva Madruga", frase: "Já nasceu de camiseta preta e antena ligada." },
  { id: "sapo", nome: "Sapo de Gala", frase: "Acorda de gravata borboleta, claro." },
  { id: "lagarto", nome: "Lagarto Solar", frase: "Óculos escuros às seis da manhã." },
  { id: "tartaruga", nome: "Seu Cágado", frase: "Devagar, mas barbudo e pontual." },
  { id: "gnomo", nome: "Gnomo Fagulha", frase: "Cabelo em chamas e uma ideia nova antes do café." },
  { id: "orc", nome: "Orcão Presa-Mansa", frase: "Enorme, de presa e colar, mas acorda sorrindo." },
  { id: "anao", nome: "Tio Barbalaranja", frase: "Dá risada antes mesmo de abrir os olhos." },
  { id: "goblin", nome: "Gobi Tremelique", frase: "Orelhudo e nervoso, sempre com medo de perder a hora." }
];
export const personagem = (id: string): Personagem => PERSONAGENS.find(p => p.id === id) ?? PERSONAGENS[0];
export const spriteUrl = (id: string, pose: Pose): string => `/personagens/${personagem(id).id}-${pose}.svg`;
