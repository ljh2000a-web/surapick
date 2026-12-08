// 학교 식단 공용 목록 (서버 전용)
// 1) 나이스(NEIS) — 전국 초·중·고 급식, AI 없이 바로  2) 누군가 등록한 식단 링크 — Upstash Redis 에 모두가 같이 쓰는 목록으로 둔다
// 링크 학교는 그날 읽은 결과도 저장해 두어, 같은 날 다른 사람은 AI 를 다시 부르지 않는다.
import type { CafeteriaResult, DayMenu, MealSlot } from "@/lib/cafeteria";

export type PlaceKind = "school" | "company";

export interface SchoolHit {
  id: string; // neis:교육청코드:학교코드 | link:이름키
  name: string;
  sub: string; // 지역·종류 또는 "등록된 식단 링크"
}

// ---------------- Upstash Redis (REST) ----------------
// Vercel → Storage → Upstash 연결 시 KV_REST_API_URL/TOKEN 이 자동으로 들어온다. 없으면 공유 기능만 빠진다.
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const REG = "surapick:schools"; // 해시: 이름키 → { name, url, at }

export async function redis<T>(...cmd: (string | number)[]): Promise<T | null> {
  if (!R_URL || !R_TOKEN) return null;
  try {
    const r = await fetch(R_URL, { method: "POST", headers: { Authorization: `Bearer ${R_TOKEN}` }, body: JSON.stringify(cmd), signal: AbortSignal.timeout(3000), cache: "no-store" });
    if (!r.ok) return null;
    return ((await r.json()) as { result: T }).result;
  } catch {
    return null; // 저장소가 잠깐 안 돼도 학식 보기는 계속 된다
  }
}

/** 이름 비교용 키: 공백 없애고 소문자 */
export const nameKey = (s: string) => s.normalize("NFC").replace(/\s+/g, "").toLowerCase().slice(0, 40);

interface LinkEntry { name: string; url: string; at: string; kind?: PlaceKind } // kind 없으면 학교

export async function registerLink(name: string, url: string, kind: PlaceKind): Promise<boolean> {
  const n = name.replace(/\s+/g, " ").trim().slice(0, 30);
  if (n.length < 2) return false;
  const entry: LinkEntry = { name: n, url, at: new Date().toISOString(), kind };
  return (await redis<number>("HSET", REG, nameKey(n), JSON.stringify(entry))) !== null;
}

export async function getLink(key: string): Promise<LinkEntry | null> {
  const v = await redis<string | null>("HGET", REG, key);
  try { return v ? (JSON.parse(v) as LinkEntry) : null; } catch { return null; }
}

async function findLinks(q: string, kind: PlaceKind): Promise<SchoolHit[]> {
  // shortcut: 목록 전체를 받아 걸러 낸다 — 등록 학교가 수천 개를 넘으면 검색용 색인(sorted set)으로 바꿀 것
  const all = await redis<string[]>("HGETALL", REG);
  if (!all) return [];
  const k = nameKey(q);
  const out: SchoolHit[] = [];
  for (let i = 0; i + 1 < all.length && out.length < 15; i += 2) {
    if (!all[i].includes(k)) continue;
    try {
      const e = JSON.parse(all[i + 1]) as LinkEntry;
      if ((e.kind ?? "school") === kind) out.push({ id: `link:${all[i]}`, name: e.name, sub: kind === "company" ? "등록된 구내식당 링크" : "등록된 식단 링크" });
    } catch { /* 깨진 항목 무시 */ }
  }
  return out;
}

/** 그날 읽은 결과 저장 (이틀 뒤 자동 삭제) */
export async function cacheDay(id: string, date: string, r: CafeteriaResult) {
  await redis("SET", `surapick:meal:${id}:${date}`, JSON.stringify(r), "EX", 172800);
}
export async function cachedDay(id: string, date: string): Promise<CafeteriaResult | null> {
  const v = await redis<string | null>("GET", `surapick:meal:${id}:${date}`);
  try { return v ? (JSON.parse(v) as CafeteriaResult) : null; } catch { return null; }
}

// ---------------- 나이스 교육정보 개방 포털 ----------------
const NEIS = "https://open.neis.go.kr/hub/";

async function neis<T>(path: string, q: Record<string, string>): Promise<T[]> {
  const p = new URLSearchParams({ Type: "json", pIndex: "1", pSize: "10", ...q });
  if (process.env.NEIS_API_KEY) p.set("KEY", process.env.NEIS_API_KEY); // 키가 없으면 한 번에 5건까지만 온다
  const r = await fetch(`${NEIS}${path}?${p}`, { signal: AbortSignal.timeout(6000), cache: "no-store" });
  if (!r.ok) throw new Error("나이스 급식 정보를 불러오지 못했사옵니다.");
  const j = (await r.json()) as Record<string, [unknown, { row: T[] }]>;
  return j[path]?.[1]?.row ?? []; // 없으면 { RESULT: INFO-200 } 만 온다
}

async function searchNeis(q: string): Promise<SchoolHit[]> {
  const rows = await neis<{ ATPT_OFCDC_SC_CODE: string; SD_SCHUL_CODE: string; SCHUL_NM: string; LCTN_SC_NM: string; SCHUL_KND_SC_NM: string }>("schoolInfo", { SCHUL_NM: q }).catch(() => []);
  return rows.map((r) => ({ id: `neis:${r.ATPT_OFCDC_SC_CODE}:${r.SD_SCHUL_CODE}`, name: r.SCHUL_NM, sub: `${r.LCTN_SC_NM} · ${r.SCHUL_KND_SC_NM}` }));
}

/** 학교: 등록된 링크(대학 등) 먼저, 그다음 나이스 초·중·고 / 회사: 등록된 구내식당 링크만 */
export async function searchSchools(q: string, kind: PlaceKind = "school"): Promise<SchoolHit[]> {
  const [links, schools] = await Promise.all([findLinks(q, kind), kind === "school" ? searchNeis(q) : []]);
  return [...links, ...schools].slice(0, 15);
}

const SLOT_BY_KO: Record<string, MealSlot> = { 조식: "breakfast", 중식: "lunch", 석식: "dinner" };

/** "순두부찌개 (1.5.6.9)<br/>배추김치(완) (9)" → ["순두부찌개", "배추김치(완)"] — 끝의 알레르기 번호를 뗀다 */
export function neisItems(raw: string): string[] {
  return raw.split(/<br\s*\/?>/i).map((s) => s.replace(/\s*\([\d.\s]+\)\s*$/, "").replace(/\s+/g, " ").trim()).filter(Boolean);
}

export async function neisDay(atpt: string, sd: string, date: string): Promise<{ place: string; day: DayMenu | null }> {
  const rows = await neis<{ SCHUL_NM: string; MMEAL_SC_NM: string; DDISH_NM: string; CAL_INFO: string }>("mealServiceDietInfo", { ATPT_OFCDC_SC_CODE: atpt, SD_SCHUL_CODE: sd, MLSV_YMD: date.replace(/-/g, "") });
  const day: DayMenu = { date, meals: {}, notes: [] };
  for (const r of rows) {
    const slot = SLOT_BY_KO[r.MMEAL_SC_NM];
    if (!slot) continue;
    const items = neisItems(r.DDISH_NM);
    if (items.length) day.meals[slot] = items;
    if (r.CAL_INFO) day.notes!.push({ slot, text: r.CAL_INFO });
  }
  return { place: rows[0]?.SCHUL_NM ?? "", day: Object.keys(day.meals).length ? day : null };
}
