// 궁녀 멘트 — "부족한 기운을 돋운다" 프레임. 톤(궁중 말투 + 밈)은 프로토타입 원본 유지.
import type { Ohang } from "./engine";

export const OHANG_DATA: Record<Ohang, { name: string; element: string; emoji: string; hanja: string }> = {
  WOOD: { name: "목(木)", element: "나무", emoji: "🌳", hanja: "木" },
  FIRE: { name: "화(火)", element: "불", emoji: "🔥", hanja: "火" },
  EARTH: { name: "토(土)", element: "흙", emoji: "🌍", hanja: "土" },
  METAL: { name: "금(金)", element: "쇠", emoji: "⚔️", hanja: "金" },
  WATER: { name: "수(水)", element: "물", emoji: "💧", hanja: "水" },
};

export const OHANG_TRAITS: Record<Ohang, { nature: string; needs: string; foodReason: string }> = {
  WOOD: {
    nature: "성장과 발전, 창의력과 진취적 기상을 상징하는 기운",
    needs: "신선하고 생명력 있는 음식으로 목의 기운을 채워야",
    foodReason: "푸른 채소와 신선한 재료가 모자란 목의 기운을 채워 오늘 하루 더 활기차게 보낼 수 있사옵니다",
  },
  FIRE: {
    nature: "열정과 활력, 따뜻함과 적극성을 상징하는 기운",
    needs: "따뜻하고 매콤한 음식으로 화의 기운을 지펴야",
    foodReason: "매콤하거나 따뜻한 음식이 식은 화의 기운에 불을 지펴 하루를 달굴 수 있사옵니다",
  },
  EARTH: {
    nature: "안정과 조화, 중심을 잡아주고 포용하는 기운",
    needs: "든든하고 포만감 있는 음식으로 토의 기운을 다져야",
    foodReason: "곡물과 뿌리채소 등 대지의 기운이 담긴 음식이 흔들리는 마음의 중심을 잡아 주옵니다",
  },
  METAL: {
    nature: "결단력과 정의, 날카롭고 명확한 판단력을 상징하는 기운",
    needs: "담백하고 깔끔한 음식으로 금의 맑은 기운을 벼려야",
    foodReason: "깔끔하고 정갈한 음식이 무뎌진 금의 판단력을 다시 날카롭게 갈아 주옵니다",
  },
  WATER: {
    nature: "지혜와 유연함, 깊고 차분한 통찰력을 상징하는 기운",
    needs: "수분이 풍부하고 시원한 음식으로 수의 흐름을 틔워야",
    foodReason: "국물 요리나 해산물이 마른 수의 기운을 적셔 통찰력 있는 하루를 열어 주옵니다",
  },
};


/** 받침 유무로 조사 선택 — "을/를", "이/가", "은/는", "과/와" */
export function josa(word: string, pair: "을/를" | "이/가" | "은/는" | "과/와"): string {
  const last = word.charCodeAt(word.length - 1);
  const hasBatchim = last >= 0xac00 && last <= 0xd7a3 ? (last - 0xac00) % 28 !== 0 : false;
  const [a, b] = pair.split("/");
  return word + (hasBatchim ? a : b);
}

export interface CommentContext {
  name: string;
  lacking: Ohang;
  dayMasterHangul: string; // 일간 한글 (예: 신)
  dayMasterHanja: string; // 辛
  todayPillar: string; // 오늘 일진 한글 (예: 갑오)
  foodName: string;
  weatherKorean: string; // 맑은 / 흐린 / 비 오는 / 더운 / 추운
}

export function buildComment(c: CommentContext, pick: number): string {
  const t = OHANG_TRAITS[c.lacking];
  const o = OHANG_DATA[c.lacking];
  const dm = `${c.dayMasterHangul}(${c.dayMasterHanja})`;
  const templates: Record<Ohang, string[]> = {
    WOOD: [
      `${c.name} 나리, 일간 ${dm}의 사주를 펼쳐보니 ${o.name}의 기운이 살짝 모자라옵니다! 오늘 일진 ${c.todayPillar}까지 살피니 나무를 심어야 할 날이로소이다. 목은 ${t.nature}인데, ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨에 ${c.foodName}만한 것이 없사옵니다! '중꺾마' 아시옵니까? 꺾이지 않는 나무처럼 오늘도 쭉쭉 뻗어나가시옵소서. 점메추 고민 끝, 완전 럭키비키잖아~ 맛있게 드시옵소서!`,
      `어머나, ${c.name} 나리! 일간 ${dm}이신데 사주에 ${o.name}이 귀하옵니다. 오늘 하늘의 기운(${c.todayPillar})을 더해 보아도 푸른 기운이 아쉬우니, ${t.needs} 하는 것이 이치이옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨까지 더해 ${josa(c.foodName, "을/를")} 안 드시면 '이게 맞아?' 소리가 절로 나올 것이옵니다. 갓생 살려면 이것이 찐이옵니다! 맛있게 드시옵소서!`,
    ],
    FIRE: [
      `${c.name} 나리, 일간 ${dm}의 사주에 ${o.name}의 불씨가 작사옵니다! 오늘 일진 ${josa(c.todayPillar, "을/를")} 살피니 불을 지펴야 할 날이옵니다. 화는 ${t.nature}인데, ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨에 ${josa(c.foodName, "이/가")}라니, 실화냐고요? 네, 실화이옵니다! 뜨거운 열정으로 오늘 하루도 불태우시옵소서. 이건 JMT 각이옵니다. 맛있게 드시옵소서!`,
      `호오, ${c.name} 나리! 일간 ${dm}이신데 사주에 ${o.name}이 식어 있사옵니다. 오늘의 천기(${c.todayPillar})로도 온기가 모자라니 ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨라 ${c.foodName} 앞에서 무릎 꿇지 않을 수 없사옵니다. 중꺾마 정신으로 화끈하게 드시옵소서! 이건 레전드 각이옵니다, ㄹㅇ로!`,
    ],
    EARTH: [
      `${c.name} 나리, 일간 ${dm}의 사주를 보니 ${o.name}의 기운이 얕사옵니다! 오늘 일진 ${c.todayPillar}까지 헤아리니 땅을 다져야 할 날이옵니다. 토는 ${t.nature}인데, ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨에 ${c.foodName}보다 좋은 것이 있겠사옵니까? 어머니 손맛 그리워지는 날, 이건 찐이옵니다. 완전 럭키비키잖아~ 맛있게 드시옵소서!`,
      `${c.name} 나리의 사주에 ${o.name}이 귀하옵니다! 일간 ${dm}에 오늘의 기운(${c.todayPillar})을 더해도 중심이 가벼우니, ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨까지 고려하면 ${josa(c.foodName, "이/가")} 정답이옵니다. 든든함이 필요한 오늘, 실패 없는 선택이옵니다! 이거 ㄹㅇ JMT예요. 맛있게 드시옵소서!`,
    ],
    METAL: [
      `${c.name} 나리, 일간 ${dm}의 사주에 ${o.name}의 날이 무디옵니다! 오늘 일진 ${josa(c.todayPillar, "을/를")} 살피니 쇠를 벼려야 할 날이옵니다. 금은 ${t.nature}인데, ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨에 ${c.foodName}의 황금빛 자태라니, 감탄이 절로 나오옵니다! 바삭한 인생을 원하시면 이것이 찐이옵니다. 이건 레전드 각이에요~ 맛있게 드시옵소서!`,
      `오호, ${c.name} 나리! 일간 ${dm}이신데 사주에 ${o.name}이 부족하옵니다. 오늘의 천기(${c.todayPillar})로도 결단이 흐릿하니 ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨라 ${c.foodName}만한 것이 없사옵니다. 깔끔하게 정리되는 하루가 되시옵소서! 중꺾마 정신으로 힘.내 하시옵소서!`,
    ],
    WATER: [
      `${c.name} 나리, 일간 ${dm}의 사주에 ${o.name}의 샘이 말라 있사옵니다! 오늘 일진 ${c.todayPillar}까지 살피니 물을 대야 할 날이옵니다. 수는 ${t.nature}인데, ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨에 ${josa(c.foodName, "이/가")}라니, 물 만난 물고기이옵니다! 시원하게 흐르는 하루 되시옵소서. 완전 럭키비키잖아~ 점메추 확정이옵니다!`,
      `${c.name} 나리, 일간 ${dm}이신데 ${o.name}의 흐름이 얕사옵니다! 오늘의 기운(${c.todayPillar})을 더해도 지혜의 물이 모자라니 ${t.needs} 하옵니다. ${t.foodReason}. ${c.weatherKorean} 날씨까지 더해 ${josa(c.foodName, "이/가")} 찰떡이옵니다. 'ㄹㅇ 이건 JMT다' 하실 것이옵니다! 점메추 고민 끝이에요~ 맛있게 드시옵소서!`,
    ],
  };
  const list = templates[c.lacking];
  return list[Math.abs(pick) % list.length];
}
