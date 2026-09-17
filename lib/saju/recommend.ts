// 추천 — 부족 오행 풀에서 날씨 가중치 + 결정적 시드로 후보 N개 (같은 사람·같은 날 = 같은 순서)
import { type Ohang, seededRandom } from "./engine";
import { FOOD_DATA, type FoodItem, type WeatherType } from "./foods";

export interface Candidate { name: string; image: string; ohang: Ohang }

export function recommend(lacking: Ohang, weather: WeatherType, seed: number, count = 3): Candidate[] {
  const rnd = seededRandom(seed);
  const pool: { f: FoodItem; w: number }[] = FOOD_DATA[lacking].map((f) => ({ f, w: f.weatherBonus.includes(weather) ? 10 : 1 }));
  const out: Candidate[] = [];
  while (out.length < count && pool.length) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = rnd() * total;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) { idx = i; break; } }
    const [picked] = pool.splice(idx, 1);
    out.push({ name: picked.f.name, image: picked.f.image, ohang: lacking });
  }
  return out;
}
