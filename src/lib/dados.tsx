import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User
} from "firebase/auth";
import {
  collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, Timestamp
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { DIAS_CARREGADOS, addDays, dayKey, emailDe, type Checkin, type Perfil } from "./dominio";

const USERS = "acordei_users";
const NAMES = "acordei_usernames";
const CHECKINS = "acordei_checkins";

interface Dados {
  /** undefined enquanto o Firebase ainda responde; null = ninguém logado */
  user: User | null | undefined;
  /** undefined enquanto carrega; null = logado mas sem perfil (falta escolher apelido e personagem) */
  perfil: Perfil | null | undefined;
  perfis: Perfil[];
  checkins: Checkin[];
  agora: Date;
  hoje: string;
}
const Ctx = createContext<Dados | null>(null);
export const useDados = (): Dados => {
  const d = useContext(Ctx);
  if (!d) throw new Error("useDados fora do DadosProvider");
  return d;
};

export function DadosProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [perfis, setPerfis] = useState<Perfil[] | undefined>(undefined);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  const uid = user?.uid;
  const hoje = dayKey(agora);
  const desde = addDays(hoje, -DIAS_CARREGADOS);

  useEffect(() => {
    if (!uid) { setPerfis(undefined); setCheckins([]); return; }
    return onSnapshot(collection(db, USERS), snap => {
      setPerfis(snap.docs.map(d => ({ uid: d.id, ...(d.data() as Omit<Perfil, "uid">) })));
    });
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, CHECKINS), where("day", ">=", desde));
    return onSnapshot(q, snap => {
      setCheckins(snap.docs.map(d => {
        const x = d.data({ serverTimestamps: "estimate" });
        return { uid: x.uid as string, day: x.day as string, at: (x.at as Timestamp).toDate() };
      }));
    });
  }, [uid, desde]);

  const perfil = uid ? (perfis === undefined ? undefined : perfis.find(p => p.uid === uid) ?? null) : null;
  const value = useMemo(() => ({ user, perfil, perfis: perfis ?? [], checkins, agora, hoje }), [user, perfil, perfis, checkins, agora, hoje]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// ---------- Conta ----------
export const entrar = (usuario: string, senha: string) => signInWithEmailAndPassword(auth, emailDe(usuario), senha);
export const criarConta = (usuario: string, senha: string) => createUserWithEmailAndPassword(auth, emailDe(usuario), senha);
export const sair = () => signOut(auth);

/** Perfil e reserva do usuário na mesma gravação: as regras exigem os dois juntos. */
export async function criarPerfil(uid: string, usuario: string, nick: string, char: string) {
  const b = writeBatch(db);
  b.set(doc(db, NAMES, usuario), { uid });
  b.set(doc(db, USERS, uid), { username: usuario, nick, char, shield: false, grupo: "global", createdAt: serverTimestamp() });
  await b.commit();
}
export const salvarPerfil = (uid: string, campos: Partial<Pick<Perfil, "nick" | "char" | "shield">>) => updateDoc(doc(db, USERS, uid), campos);

// ---------- Check-in ----------
export const idCheckin = (uid: string, dia: string) => `${uid}_${dia}`;
/** A hora é a do servidor (serverTimestamp): ninguém digita horário. O dia do documento vem do relógio do aparelho e as regras conferem. */
export const registrarAcordei = (uid: string, dia: string) => setDoc(doc(db, CHECKINS, idCheckin(uid, dia)), { uid, day: dia, at: serverTimestamp() });
export const desfazerAcordei = (uid: string, dia: string) => deleteDoc(doc(db, CHECKINS, idCheckin(uid, dia)));
