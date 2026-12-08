// 누적 방문 횟수 — GET: 지금 숫자, POST: 1 올리고 그 숫자 (Upstash 없으면 count: null)
import { redis } from "@/lib/schools";

export const runtime = "nodejs";
const KEY = "surapick:visits";
const BASE = 10262; // 카운터를 달기 전까지의 방문 횟수 (2026-12-08 기준)

const total = (n: number | null) => (n === null ? null : BASE + n);

export async function GET() {
  // GET 은 키가 아직 없을 때도 null 이라, 0을 더하는 INCRBY 로 읽는다
  return Response.json({ count: total(await redis<number>("INCRBY", KEY, 0)) });
}

export async function POST() {
  return Response.json({ count: total(await redis<number>("INCR", KEY)) });
}
