// 추천 — 오늘 채울 오행의 음식 풀에서 요소별 가중치(scoring.ts)로 후보 N개를 뽑는다.
// 같은 사람·같은 날·같은 최근기록이면 항상 같은 순서(시드 고정).
import { type Ohang, seededRandom } from "./engine";
import { DESSERT_DATA, FOOD_DATA, REGIONAL_FOOD_DATA, type FoodItem } from "./foods";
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
  // 사주(오행)가 먼저: 지역 전용 음식은 오늘 채울 오행 것 중, 그 지역에 있을 때만 한 개만 풀에 더한다.
  // 자주 나오지 않게 지역 가점은 주지 않는다(이미 그 지역에서만 나오므로).
  const inSeason = (f: FoodItem) => (!f.months || f.months.includes(ctx.month)) && !ctx.avoid?.(f.name); // 제철이 아니거나 못 먹는 음식은 뺀다
  const local = REGIONAL_FOOD_DATA[ctx.lacking].filter((f) => inSeason(f) && ctx.localFoods?.includes(f.name));
  const extra = local.length ? [local[Math.floor(rnd() * local.length)]] : [];
  const pool = [
    ...FOOD_DATA[ctx.lacking].filter(inSeason).map((f) => ({ f, s: scoreFood(f, ctx) })),
    ...extra.map((f) => ({ f, s: scoreFood(f, { ...ctx, localFoods: [] }) })),
  ];
  // 못 먹는 것을 빼고 나니 오늘 오행 음식이 없으면, 다른 오행 음식이라도 올린다 (빈 결과보다 낫다)
  if (!pool.length) for (const k of Object.keys(FOOD_DATA) as Ohang[]) pool.push(...FOOD_DATA[k].filter(inSeason).map((f) => ({ f, s: scoreFood(f, ctx) })));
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

/** 식후 디저트 1개 — 같은 오행 디저트 중 제철인 것을 날씨·취향 가중치로 하나 뽑는다 */
export function pickDessert(ctx: ScoringContext, seed: number): Candidate | null {
  const rnd = seededRandom(seed ^ 0x5eed); // 밥 추천과 다른 순서
  const pool = DESSERT_DATA[ctx.lacking]
    .filter((f) => (!f.months || f.months.includes(ctx.month)) && !ctx.avoid?.(f.name))
    .map((f) => ({ f, w: scoreFood(f, { ...ctx, localFoods: [] }).weight }));
  let r = rnd() * pool.reduce((sum, p) => sum + p.w, 0);
  const hit = pool.find((p) => (r -= p.w) <= 0) ?? pool[pool.length - 1];
  return hit ? { name: hit.f.name, image: hit.f.image, ohang: ctx.lacking } : null;
}
