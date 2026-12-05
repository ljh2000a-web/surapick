// 오늘의 학식 API — POST { school?(검색 결과 id) | url?(+name?) | image?(data URL), date: "YYYY-MM-DD", weekday: "수" }
// 1) 나이스 초·중·고는 바로  2) knuh.ac.kr 식단 페이지면 전용 읽기  3) 그 밖의 링크는 본문 글자를, 사진은 그대로 Gemini 에 보내 오늘 메뉴만 뽑는다
// 링크로 오늘 메뉴가 읽히면 그 학교를 공용 목록에 올리고(최신 링크로 교체), 그날 결과를 저장해 다른 사람은 AI 없이 받는다.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { htmlToText, isKnuhMealUrl, parseKnuh, splitItems, type CafeteriaResult, type DayMenu, type MealSlot } from "@/lib/cafeteria";
import { cacheDay, cachedDay, getLink, nameKey, neisDay, registerLink } from "@/lib/schools";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_HTML = 1_500_000; // 1.5MB
const MAX_IMAGE = 4_000_000; // 약 4MB (Vercel 요청 한도 4.5MB 아래)
const MAX_TEXT = 40_000; // AI 에 보낼 글자 수 상한

const fail = (error: string, status = 400) => Response.json({ success: false, error }, { status });

/** 사설망·루프백 주소면 true — 서버가 내부 주소를 대신 열지 않게 */
function isPrivateIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.");
}

async function fetchPage(raw: string): Promise<{ url: URL; html: string }> {
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error("링크 형식이 올바르지 않사옵니다."); }
  for (let hop = 0; hop < 4; hop++) {
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("http·https 링크만 읽을 수 있사옵니다.");
    if (url.port && !["80", "443"].includes(url.port)) throw new Error("이 링크는 읽을 수 없사옵니다.");
    const addrs = isIP(url.hostname) ? [{ address: url.hostname }] : await lookup(url.hostname, { all: true }).catch(() => []);
    if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("이 링크는 읽을 수 없사옵니다.");
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "Mozilla/5.0 (SurapickBot; +https://surapick-drab.vercel.app)", Accept: "text/html,*/*" } });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = new URL(res.headers.get("location")!, url); // 넘겨주는 주소도 다시 검사
      continue;
    }
    if (!res.ok) throw new Error(`페이지를 열지 못했사옵니다 (${res.status}).`);
    if (!/text\/html|text\/plain|application\/xhtml/.test(res.headers.get("content-type") ?? "")) throw new Error("식단이 적힌 웹페이지 링크가 아니옵니다. 사진으로 올려 주시오.");
    const buf = await res.arrayBuffer();
    if (buf.byteLength > MAX_HTML) throw new Error("페이지가 너무 크옵니다. 사진으로 올려 주시오.");
    const type = res.headers.get("content-type") ?? "";
    const charset = /charset=([\w-]+)/i.exec(type)?.[1] ?? "utf-8";
    let html: string;
    try { html = new TextDecoder(charset).decode(buf); } catch { html = new TextDecoder("utf-8").decode(buf); }
    return { url, html };
  }
  throw new Error("링크가 너무 여러 번 넘겨지옵니다.");
}

// ---------------- Gemini ----------------
const SCHEMA = {
  type: "object",
  properties: {
    found: { type: "boolean", description: "요청한 날짜의 식단이 자료에 분명히 있으면 true" },
    place: { type: "string", description: "식당·기관 이름 (모르면 빈 문자열)" },
    breakfast: { type: "array", items: { type: "string" } },
    lunch: { type: "array", items: { type: "string" } },
    dinner: { type: "array", items: { type: "string" } },
    note: { type: "string", description: "운영 시간·대상 제한 같은 짧은 안내 (없으면 빈 문자열)" },
  },
  required: ["found", "place", "breakfast", "lunch", "dinner", "note"],
};

async function askGemini(parts: object[], date: string, weekday: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI 키가 설정되지 않아 이 링크·사진은 읽을 수 없사옵니다.");
  const prompt = [
    `오늘은 ${date} (${weekday}요일)입니다. 아래 자료는 학교·회사 식당의 식단표입니다.`,
    `오늘 날짜(${date}, ${weekday}요일)의 아침·점심·저녁 메뉴만 찾아 주세요.`,
    "규칙:",
    "- 자료에 오늘 날짜(또는 오늘 요일이 분명히 이번 주 표에 해당하는 경우)의 식단이 없으면 found=false 로 하고 메뉴는 빈 배열.",
    "- 추측하거나 지어내지 말 것. 자료에 적힌 메뉴 이름만 그대로 옮길 것.",
    "- 조식=breakfast, 중식=lunch, 석식=dinner. 코너가 여러 개면 메뉴를 모두 합쳐도 됨.",
    "- 밥·국·반찬을 각각 한 항목으로. 가격·칼로리·알레르기 번호는 빼고, 이용 대상 제한·운영 안내는 note 에.",
  ].join("\n");
  // 모델이 붐비면(503·429·500) 다음 모델로 넘어간다
  const models = [...new Set([process.env.GEMINI_MODEL, "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"].filter(Boolean) as string[])];
  let j: { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null = null;
  let lastStatus = 0;
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }, ...parts] }],
        generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA },
      }),
    }).catch((e) => { console.error("gemini timeout", model, String(e).slice(0, 80)); return null; });
    if (!res) { lastStatus = 503; continue; }
    const body = await res.json().catch(() => null);
    if (res.ok) { j = body; break; }
    lastStatus = res.status;
    console.error("gemini error", model, res.status, JSON.stringify(body)?.slice(0, 200));
    if (![404, 429, 500, 503].includes(res.status)) break;
  }
  if (!j) throw new Error(lastStatus === 429 || lastStatus === 503 ? "AI 가 잠시 붐비옵니다. 조금 뒤 다시 해 주시오." : "AI 가 자료를 읽지 못했사옵니다.");
  const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  try {
    return JSON.parse(text) as { found: boolean; place: string; breakfast: string[]; lunch: string[]; dinner: string[]; note: string };
  } catch {
    throw new Error("AI 답을 해석하지 못했사옵니다.");
  }
}

function toDay(date: string, a: Awaited<ReturnType<typeof askGemini>>): DayMenu | null {
  if (!a.found) return null;
  const meals: DayMenu["meals"] = {};
  for (const k of ["breakfast", "lunch", "dinner"] as MealSlot[]) {
    const items = (a[k] ?? []).flatMap((s) => splitItems(String(s)).items).slice(0, 20);
    if (items.length) meals[k] = items;
  }
  if (!Object.keys(meals).length) return null;
  return { date, meals, notes: a.note ? [{ text: a.note.slice(0, 120) }] : [] };
}

/** 정부청사관리본부 식단 (gbmo.go.kr ...?gbd=CD002&rc=1030) — 주간 식단이 이미지로만 올라와 그 이미지를 AI 에 보낸다 */
async function readGbmo(u: URL, raw: string, date: string, weekday: string): Promise<CafeteriaResult> {
  const gbd = u.searchParams.get("gbd") ?? "", rc = u.searchParams.get("rc") ?? "";
  if (!/^CD\d{3}$/.test(gbd) || !/^\d{1,6}$/.test(rc)) throw new Error("청사와 식당을 고른 뒤의 링크를 넣어 주시오.");
  const r = await fetch("https://gbmo.go.kr/chungsa/dv/dietView/selectDietView.do", { method: "POST", headers: { "Content-Type": "application/json; charset=UTF-8" }, body: JSON.stringify({ sysId: "chungsa", gbd, rc }), signal: AbortSignal.timeout(8000) });
  const rows = r.ok ? ((await r.json().catch(() => [])) as { fileStreCours?: string }[]) : [];
  const path = rows[0]?.fileStreCours;
  if (!path || !path.startsWith("/")) return { success: true, source: "ai", day: null, url: raw };
  const img = await fetch(new URL(path, "https://gbmo.go.kr"), { signal: AbortSignal.timeout(8000) });
  const type = img.headers.get("content-type") ?? "";
  if (!img.ok || !/^image\/(png|jpeg|webp)/.test(type)) throw new Error("식단 이미지를 열지 못했사옵니다.");
  const buf = await img.arrayBuffer();
  if (buf.byteLength > MAX_IMAGE) throw new Error("식단 이미지가 너무 크옵니다.");
  const a = await askGemini([{ inline_data: { mime_type: type.split(";")[0], data: Buffer.from(buf).toString("base64") } }], date, weekday);
  return { success: true, source: "ai", place: a.place || undefined, day: toDay(date, a), url: raw };
}

/** 식단 링크 읽기 — 학교 전용 읽기 또는 AI */
async function readLink(raw: string, date: string, weekday: string): Promise<CafeteriaResult> {
  const u = (() => { try { return new URL(raw); } catch { return null; } })();
  if (u?.hostname === "gbmo.go.kr" && u.pathname.startsWith("/chungsa/dv/dietView/")) return readGbmo(u, raw, date, weekday);
  const { url: final, html } = await fetchPage(raw);
  if (isKnuhMealUrl(final)) {
    const day = parseKnuh(html, date);
    return { success: true, source: "school", place: "한국전통문화대학교 학생식당", day: day && Object.keys(day.meals).length ? day : null, url: raw };
  }
  const text = htmlToText(html);
  if (text.length < 30) throw new Error("페이지에서 글자를 찾지 못했사옵니다. 식단표를 캡처해 사진으로 올려 주시오.");
  const a = await askGemini([{ text: `[자료: ${final.href}]
${text.slice(0, MAX_TEXT)}` }], date, weekday);
  return { success: true, source: "ai", place: a.place || undefined, day: toDay(date, a), url: raw };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return fail("요청을 읽을 수 없나이다."); }
  const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : null;
  const weekday = typeof body.weekday === "string" && /^[월화수목금토일]$/.test(body.weekday) ? body.weekday : null;
  if (!date || !weekday) return fail("날짜 정보가 없사옵니다.");
  const school = typeof body.school === "string" ? body.school.slice(0, 60) : "";
  const url = typeof body.url === "string" ? body.url.trim().slice(0, 2000) : "";
  const name = typeof body.name === "string" ? body.name.replace(/\s+/g, " ").trim().slice(0, 30) : "";
  const kind = body.kind === "company" ? "company" : "school";
  const image = typeof body.image === "string" ? body.image : "";
  if (!school && !url && !image) return fail("학교를 고르거나 링크·사진을 주시오.");

  try {
    // 검색해서 고른 학교
    if (school) {
      const n = /^neis:([A-Z0-9]{2,5}):(\d{5,10})$/.exec(school);
      if (n) {
        const hit = await cachedDay(school, date);
        if (hit) return Response.json(hit);
        const { place, day } = await neisDay(n[1], n[2], date);
        const out: CafeteriaResult = { success: true, source: "neis", place: place || undefined, day };
        if (day) await cacheDay(school, date, out);
        return Response.json(out);
      }
      const l = /^link:(.+)$/.exec(school);
      if (!l) return fail("학교 정보가 올바르지 않사옵니다.");
      const hit = await cachedDay(school, date);
      if (hit) return Response.json({ ...hit, shared: true });
      const entry = await getLink(l[1]);
      if (!entry) return fail("등록된 학교를 찾지 못했사옵니다. 다시 검색해 주시오.");
      const out = { ...(await readLink(entry.url, date, weekday)), place: entry.name };
      if (out.day) await cacheDay(school, date, out);
      return Response.json({ ...out, shared: true });
    }

    if (image) {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
      if (!m) return fail("jpg·png·webp 사진만 읽을 수 있사옵니다.");
      if (m[2].length * 0.75 > MAX_IMAGE) return fail("사진이 너무 크옵니다.");
      const a = await askGemini([{ inline_data: { mime_type: m[1], data: m[2] } }], date, weekday);
      const out: CafeteriaResult = { success: true, source: "ai", place: a.place || undefined, day: toDay(date, a) };
      return Response.json(out);
    }

    // 링크 — 오늘 메뉴가 읽히면 공용 목록에 올린다 (이름은 사용자가 적은 것, 없으면 읽어 낸 식당 이름)
    const out = await readLink(url, date, weekday);
    const label = name || out.place || "";
    if (out.day && label && (await registerLink(label, url, kind))) {
      const id = `link:${nameKey(label)}`;
      out.registered = { id, name: label.slice(0, 30) };
      await cacheDay(id, date, { ...out, place: label });
    }
    return Response.json(out);
  } catch (e) {
    const msg = e instanceof Error && /[가-힣]/.test(e.message) ? e.message : "식단을 읽는 중 문제가 생겼사옵니다.";
    if (!(e instanceof Error && /[가-힣]/.test(e.message))) console.error("cafeteria error", e);
    return fail(msg, 502);
  }
}
