// 의견·오류 보내기 — 받은 글을 구글 시트(Apps Script 웹 앱)로 넘긴다. 시트 주소는 서버 환경변수에만 둔다.
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// shortcut: 서버 인스턴스마다 따로 세는 간단한 도배 막기 — 악용이 생기면 Vercel KV 같은 공용 저장소로 옮길 것
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > 5;
}

export async function POST(request: Request) {
  const hook = process.env.FEEDBACK_SHEET_URL;
  if (!hook) return fail("아직 의견 받는 곳이 준비되지 않았사옵니다.", 503);

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return fail("요청을 읽을 수 없나이다."); }
  if (str(body.website, 10)) return NextResponse.json({ success: true }); // 봇이 채우는 숨은 칸

  const kind = body.kind === "bug" ? "오류" : "의견";
  const message = str(body.message, 1000);
  if (message.length < 2) return fail("내용을 적어 주시오.");

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return fail("잠시 뒤에 다시 보내 주시오.", 429);

  const row = {
    time: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", dateStyle: "short", timeStyle: "medium" }).format(new Date()),
    kind,
    message,
    contact: str(body.contact, 100),
    version: str(body.version, 20),
    device: str(body.device, 300),
    screen: str(body.screen, 20),
  };

  try {
    const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row), redirect: "follow", signal: AbortSignal.timeout(10_000) });
    const j = (await r.json().catch(() => null)) as { ok?: boolean } | null;
    if (!r.ok || !j?.ok) throw new Error(`sheet ${r.status}`);
  } catch (e) {
    console.error("feedback", e);
    return fail("보내지 못했사옵니다. 잠시 뒤에 다시 해 주시오.", 502);
  }
  return NextResponse.json({ success: true });
}
