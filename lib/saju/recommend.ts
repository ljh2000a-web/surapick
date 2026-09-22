// 추천 — 오늘 채울 오행의 음식 풀에서 요소별 가중치(scoring.ts)로 후보 N개를 뽑는다.
// 같은 사람·같은 날·같은 최근기록이면 항상 같은 순서(시드 고정).
import { type Ohang, seededRandom } from "./engine";
import { FOOD_DATA } from "./foods";
import { scoreFood, type FactorKey, type ScoringContext } from "./scoring";

export interface Candidate {
  name: string;
  image: string;
  ohang: Ohang;
  /** 이 음식이 뽑힌 이유 — 요소별 기여도 (관리자·디버그·설명용) */
  parts?: Partial<Record<FactorKey, number>>;
}

export function recommend(ctx: ScoringContext, seed: number, count = 3): Candidate[] {
  const rnd = seededRandom(seed);
  const pool = FOOD_DATA[ctx.lacking].map((f) => ({ f, s: scoreFood(f, ctx) }));
  const out: Candidate[] = [];
  while (out.length < count && pool.length) {
    const total = pool.reduce((sum, p) => sum + p.s.weight, 0);
    let r = rnd() * total;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].s.weight;
      if (r <= 0) { idx = i; break; }
    }
    const [picked] = pool.splice(idx, 1);
    out.push({ name: picked.f.name, image: picked.f.image, ohang: ctx.lacking, parts: picked.s.parts });
  }
  return out;
}
