// 학교·회사 검색 — GET ?q=이름&kind=school|company → 등록된 식단 링크 (+ 학교면 나이스 초·중·고)
import { searchSchools } from "@/lib/schools";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  if (q.length < 2) return Response.json({ success: true, schools: [] });
  const kind = new URL(request.url).searchParams.get("kind") === "company" ? "company" : "school";
  return Response.json({ success: true, schools: await searchSchools(q, kind) });
}
