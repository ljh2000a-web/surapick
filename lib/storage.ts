// 기기 저장 — 내 정보·추천 기록·즐겨찾기·좋아요/싫어요. 이 브라우저(휴대폰)에만 남고 서버로 가지 않는다.
// shortcut: localStorage 라 기기를 바꾸면 사라짐, 회원 기능이 생기면 서버 저장으로 옮긴다.

import { OHANG_ORDER, type OhangKey as Ohang } from "./ohang-ui";
import { cleanAvoid, type Avoid } from "./saju/avoid";

export interface Profile {
  name: string;
  gender: "male" | "female";
  calendar: "solar" | "lunar";
  leapMonth: boolean;
  year: number;
  month: number;
  day: number;
  hour: number | null;
}

export interface HistoryItem {
  at: string; // ISO 시각
  food: string;
  image: string;
  ohang: Ohang; // 채운 기운(부족 오행)
  name: string;
}

export interface FavItem {
  food: string;
  image: string;
  ohang: Ohang;
}

const K = { profile: "surapick.profile", history: "surapick.history", favs: "surapick.favs", recent: "surapick.recent", prefs: "surapick.prefs", avoid: "surapick.avoid" };
const RECENT_MAX = 20;
const HISTORY_MAX = 50;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 저장소 차단 시 무시 */ }
}

const isOhang = (v: unknown): v is Ohang => typeof v === "string" && (OHANG_ORDER as string[]).includes(v);

export function loadProfile(): Profile | null {
  const p = read<Partial<Profile> | null>(K.profile, null);
  if (!p || typeof p.name !== "string" || !p.year || !p.month || !p.day) return null;
  if (p.gender !== "male" && p.gender !== "female") return null;
  return {
    name: p.name,
    gender: p.gender,
    calendar: p.calendar === "lunar" ? "lunar" : "solar",
    leapMonth: !!p.leapMonth,
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: typeof p.hour === "number" ? p.hour : null,
  };
}
export const saveProfile = (p: Profile) => write(K.profile, p);
export const clearProfile = () => { try { localStorage.removeItem(K.profile); } catch { /* 무시 */ } };

export function loadHistory(): HistoryItem[] {
  const arr = read<unknown[]>(K.history, []);
  return Array.isArray(arr)
    ? (arr.filter((h) => h && typeof (h as HistoryItem).food === "string" && isOhang((h as HistoryItem).ohang)) as HistoryItem[])
    : [];
}
export function addHistory(item: HistoryItem) {
  write(K.history, [item, ...loadHistory()].slice(0, HISTORY_MAX));
}
export const clearHistory = () => write(K.history, []);

// 최근 추천받은 메뉴 — 같은 메뉴가 며칠째 반복되지 않도록 /api/saju 에 함께 보낸다
export function readRecent(): string[] {
  const arr = read<unknown[]>(K.recent, []);
  return Array.isArray(arr) ? (arr.filter((v) => typeof v === "string") as string[]).slice(0, RECENT_MAX) : [];
}
export function pushRecent(names: string[]) {
  write(K.recent, [...names, ...readRecent().filter((n) => !names.includes(n))].slice(0, RECENT_MAX));
}

export function loadFavs(): FavItem[] {
  const arr = read<unknown[]>(K.favs, []);
  return Array.isArray(arr) ? (arr.filter((f) => f && typeof (f as FavItem).food === "string" && isOhang((f as FavItem).ohang)) as FavItem[]) : [];
}
export const isFav = (food: string) => loadFavs().some((f) => f.food === food);
/** 즐겨찾기 넣기/빼기 — 바뀐 뒤 상태(true=담김)를 돌려준다 */
export function toggleFav(item: FavItem): boolean {
  const favs = loadFavs();
  const on = favs.some((f) => f.food === item.food);
  write(K.favs, on ? favs.filter((f) => f.food !== item.food) : [item, ...favs]);
  return !on;
}

/** 음식별 좋아요(1)/싫어요(-1). 추천 요청에 같이 보내 개인 맞춤 점수로 쓴다 */
export type Pref = 1 | -1;
export function loadPrefs(): Record<string, Pref> {
  const o = read<Record<string, unknown>>(K.prefs, {});
  const out: Record<string, Pref> = {};
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (v === 1 || v === -1) out[k] = v;
  return out;
}
/** 같은 걸 다시 누르면 취소(0). 바뀐 뒤 값을 돌려준다 */
export function togglePref(food: string, v: Pref): Pref | 0 {
  const prefs = loadPrefs();
  const next = prefs[food] === v ? 0 : v;
  if (next) prefs[food] = next; else delete prefs[food];
  write(K.prefs, prefs);
  return next;
}

/** 못 먹는 음식 (알레르기·식성 분류 + 직접 적은 단어). 추천 요청에 같이 보낸다 */
export function loadAvoid(): Avoid { return cleanAvoid(read<unknown>(K.avoid, null)); }
export function saveAvoid(a: Avoid) { write(K.avoid, cleanAvoid(a)); }
