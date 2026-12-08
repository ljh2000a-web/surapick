// 추천 점수 엔진 — 요소(factor)를 더해 음식별 가중치를 만든다.
//
// 설계 의도: 추천 기준을 늘리거나 비중을 바꿀 때 **이 파일의 WEIGHTS 숫자만** 고치면 되도록 분리했다.
// 각 요소는 음식 1개에 대해 -1 ~ +1 을 돌려주고, 최종 가중치 = BASE + Σ(비중 × 요소점수) 다.
// 비중 0 인 요소는 계산에 참여하지 않으므로, 데이터가 준비되지 않은 요소를 0 으로 두고 나중에 켜면 된다.
//
// 예) 베타 결과 "날씨 영향이 과하다" → weather 9 → 4,  "취향이 중요하다" → preference 0 → 6.
import type { Ohang } from "./engine";
import type { FoodItem, WeatherType } from "./foods";

export type FactorKey = "weather" | "timeOfDay" | "region" | "season" | "preference" | "history" | "repeat";

/** 요소별 비중. 0 = 사용 안 함(데이터 준비 전). 운영 중 이 값만 조정한다. */
export const WEIGHTS: Record<FactorKey, number> = {
  weather: 9, // 현재 날씨와 맞는 음식 (지금 유일하게 켜져 있는 환경 요소)
  timeOfDay: 6, // 점심(10~15시)·저녁(16~22시)에 더 어울리는 음식 (foods.ts 의 meal 태그)
  region: 4, // 지금 있는 지역의 명물 — 살짝만 (날씨 9·시간대 6보다 작게) (regional.ts, 위치 허용 시)
  season: 0, // 계절 — 음식 데이터에 계절 태그 추가 후 활성화
  preference: 10, // 좋아요(+0.5 → +5, 날씨보다 작게)·싫어요(-1 → -10, 거의 안 나옴). 결과 화면 버튼, 기기에 저장
  history: 0, // 과거 실제 선택 패턴(국물류 선호 등) — 이력 저장 후 활성화
  repeat: 8, // 최근 추천된 메뉴 반복 방지 (기기에 저장된 최근 기록 기준)
};

/** 음식 1개의 가중치 하한. 어떤 요소도 못 맞춰도 후보에서 완전히 배제되지는 않게 한다. */
export const BASE_WEIGHT = 1;

export interface ScoringContext {
  /** 오늘 채울 오행 — 현재는 후보 풀을 이 오행으로 한정한다(하드 필터). */
  lacking: Ohang;
  weather: WeatherType;
  /** 0~23. 사용자 기기 기준 현재 시각 (시간대 요소용) */
  hour: number;
  /** 1~12, 한국 시각. 제철 음식 거르기(recommend)와 계절 요소(지금은 비중 0)에 쓴다 */
  month: number;
  /** 최근 추천받은 음식 이름들 (최신순). 반복 방지 요소가 사용한다. */
  recentFoods: string[];
  /** 지금 있는 지역의 명물 음식 이름 (위치를 모르면 빈 배열) */
  localFoods?: string[];
  /** 못 먹는 음식이면 true — 후보에서 아예 뺀다 (lib/saju/avoid.ts) */
  avoid?: (name: string) => boolean;
  /** 좋아요/싫어요 (음식명 → 좋아요 0.5, 싫어요 -1) */
  preferences?: Record<string, number>;
  /** 2단계: 실제 선택 이력에서 추출한 성향 (태그 → -1~1) */
  historyBias?: Record<string, number>;
}

export interface Factor {
  key: FactorKey;
  label: string;
  /** -1 ~ +1 */
  score: (food: FoodItem, ctx: ScoringContext) => number;
}

/** 시각 → 끼니. 아침·야식 시간은 null (시간대 요소 미적용) */
export function mealAt(hour: number): "lunch" | "dinner" | null {
  if (hour >= 10 && hour <= 15) return "lunch";
  if (hour >= 16 && hour <= 22) return "dinner";
  return null;
}

/** 최근 N번 안에 나온 음식일수록 크게 감점 (가장 최근 -1 → 오래될수록 0 에 수렴) */
const RECENT_WINDOW = 10;

export const FACTORS: Factor[] = [
  {
    key: "weather",
    label: "현재 날씨",
    score: (food, ctx) => (food.weatherBonus.includes(ctx.weather) ? 1 : 0),
  },
  {
    key: "timeOfDay",
    label: "시간대",
    // 지금 끼니와 맞으면 +1, 반대 끼니 음식이면 -1, 태그 없음(둘 다 무난)·그 밖의 시간은 0
    score: (food, ctx) => {
      const now = mealAt(ctx.hour);
      if (!now || !food.meal) return 0;
      return food.meal === now ? 1 : -1;
    },
  },
  {
    key: "region",
    label: "지역 명물",
    score: (food, ctx) => (ctx.localFoods?.includes(food.name) ? 1 : 0),
  },
  {
    key: "season",
    label: "계절",
    // 음식 데이터에 seasonTags(봄·여름·가을·겨울)가 생기면 여기서 읽는다.
    score: () => 0,
  },
  {
    key: "preference",
    label: "사용자 취향",
    score: (food, ctx) => ctx.preferences?.[food.name] ?? 0,
  },
  {
    key: "history",
    label: "과거 선택 패턴",
    // 2단계: 음식의 속성 태그(국물·매움·면 등) × 사용자 성향. 태그가 생기면 여기서 합산한다.
    score: () => 0,
  },
  {
    key: "repeat",
    label: "반복 방지",
    score: (food, ctx) => {
      const i = ctx.recentFoods.indexOf(food.name);
      if (i < 0) return 0;
      return -(1 - Math.min(i, RECENT_WINDOW) / RECENT_WINDOW);
    },
  },
];

export interface FoodScore {
  weight: number;
  /** 요소별 (점수 × 비중) — 디버그·관리자 화면·사용자 설명용 */
  parts: Partial<Record<FactorKey, number>>;
}

export function scoreFood(food: FoodItem, ctx: ScoringContext): FoodScore {
  const parts: Partial<Record<FactorKey, number>> = {};
  let weight = BASE_WEIGHT;
  for (const f of FACTORS) {
    const w = WEIGHTS[f.key];
    if (!w) continue; // 비중 0 = 꺼진 요소
    const contribution = w * f.score(food, ctx);
    if (contribution !== 0) parts[f.key] = Math.round(contribution * 100) / 100;
    weight += contribution;
  }
  return { weight: Math.max(0.05, weight), parts };
}

/** 지금 켜져 있는 요소 목록 (응답·문서에 노출) */
export function activeFactors(): { key: FactorKey; label: string; weight: number }[] {
  return FACTORS.filter((f) => WEIGHTS[f.key] !== 0).map((f) => ({ key: f.key, label: f.label, weight: WEIGHTS[f.key] }));
}
