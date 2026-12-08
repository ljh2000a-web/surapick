// 오날 멘트 — "부족한 기운을 돋운다" 프레임, 궁중 말투로 짧게.
import type { Ohang } from "./engine";
import type { WeatherType } from "./foods";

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
export function josa(word: string, pair: "을/를" | "이/가" | "은/는" | "과/와" | "으로/로"): string {
  const last = word.charCodeAt(word.length - 1);
  const hasBatchim = last >= 0xac00 && last <= 0xd7a3 ? (last - 0xac00) % 28 !== 0 : false;
  // "으로/로": 받침 없음이나 ㄹ 받침이면 "로"
  if (pair === "으로/로") return word + (hasBatchim && (last - 0xac00) % 28 !== 8 ? "으로" : "로");
  const [a, b] = pair.split("/");
  return word + (hasBatchim ? a : b);
}

export interface CommentContext {
  name: string;
  lacking: Ohang;
  todayPillar: string; // 오늘 일진 한글 (예: 갑오)
  foodName: string;
  weather: WeatherType;
  hour: number; // 0~23, 사용자 기기 시각
  region: { label: string; dish: string } | null; // 이 음식이 지금 지역의 명물이면 지역 이름·본고장 이름
}

type FoodKind = "coldNoodle" | "raw" | "porridge" | "fried" | "noodle" | "soup" | "braised" | "grill" | "pancake" | "rice" | "other";

/** 음식 이름으로 대략의 종류를 가린다 (순서 중요: 탕수육은 튀김, 갈비찜은 찜) */
export function foodKind(n: string): FoodKind {
  if (/^육회비빔밥$/.test(n)) return "rice";
  if (/회|초밥|포케|삼합/.test(n)) return "raw";
  if (/죽$/.test(n)) return "porridge";
  if (/치킨|튀김|까스|강정|탕수육|깐풍기|꿔바로우|카츠|피쉬/.test(n)) return "fried";
  if (/순두부|물닭갈비/.test(n)) return "soup";
  if (/냉면|막국수|콩국수|밀면|쫄면|^소바$/.test(n)) return "coldNoodle";
  if (/면|국수|라멘|라면|우동|소바|파스타|짬뽕|수제비/.test(n)) return "noodle";
  if (/찜/.test(n)) return "braised";
  if (/탕|국$|국밥|찌개|훠궈|샤브|스튜|육개장|청국장/.test(n)) return "soup";
  if (/구이|갈비|삼겹살|곱창|막창|불고기|꼬치|야키토리|스테이크|족발|보쌈|차슈/.test(n)) return "grill";
  if (/전$/.test(n)) return "pancake";
  if (/밥|동$|비빔|백반|카레|커리|리조또|필라프|오므라이스/.test(n)) return "rice";
  return "other";
}

const OHANG_LINE: Record<Ohang, ((c: CommentContext) => string)[]> = {
  WOOD: [
    (c) => `${c.name} 나리, 오늘 목(木) 기운이 겨울나무처럼 앙상하옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리 마음밭에 목(木) 새싹 하나 심을 날이옵니다.`,
    (c) => `${c.name} 나리, 목(木) 기운이 시들시들하여 소인이 물 주러 왔사옵니다.`,
  ],
  FIRE: [
    (c) => `${c.name} 나리, 오늘 화(火) 기운이 불 꺼진 아궁이 같사옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리 열정에 장작 한 단 넣어 드릴 날이옵니다.`,
    (c) => `${c.name} 나리, 오늘은 '불타는 열정'이 아니라 '불 꺼진 열정'이옵니다.`,
  ],
  EARTH: [
    (c) => `${c.name} 나리, 오늘 토(土) 기운이 모래성처럼 흔들리옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 땅처럼 묵직한 토(土) 기운이 필요하옵니다.`,
    (c) => `${c.name} 나리, 오늘은 중심 잡기 난이도 '상'이옵니다. 토(土) 기운이 모자라옵니다.`,
  ],
  METAL: [
    (c) => `${c.name} 나리, 오늘 금(金) 기운이 녹슨 칼 같사옵니다. 숫돌 대령이옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리 판단력에 금(金) 한 숟갈 얹을 날이옵니다.`,
    (c) => `${c.name} 나리, 금(金) 기운이 모자라 '뭐 먹지'도 못 정하실 날이라 소인이 골랐사옵니다.`,
  ],
  WATER: [
    (c) => `${c.name} 나리, 오늘 수(水) 기운이 사막처럼 말라 있사옵니다. 오아시스를 찾아왔사옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 촉촉한 수(水) 기운 한 바가지가 필요하옵니다.`,
    (c) => `${c.name} 나리, 수(水) 기운 충전 20%이옵니다. 충전기는 바로 이 수라이옵니다.`,
  ],
};

// 날씨 × 음식 종류. 맞는 칸이 없으면 날씨만 보는 문장을 쓴다
const PAIR: Partial<Record<WeatherType, Partial<Record<FoodKind, (f: string) => string>>>> = {
  cold: {
    soup: (f) => `${f} 국물 한 숟갈이면 핫팩 열 개 부럽지 않사옵니다.`,
    noodle: (f) => `찬바람엔 김 서린 ${f}, 안경은 잠시 벗어 두시옵소서.`,
    coldNoodle: (f) => `한겨울에 ${f}라니, 진짜 미식가만 아는 맛이옵니다.`,
    porridge: (f) => `${josa(f, "은/는")} 겨울 이불처럼 속을 포근히 덮어 주옵니다.`,
    braised: (f) => `뭉근히 졸인 ${f}, 추위까지 같이 녹여 버리옵니다.`,
    grill: (f) => `추운 날엔 지글지글 ${f} 앞이 곧 아랫목이옵니다.`,
  },
  hot: {
    coldNoodle: (f) => `더위엔 ${f}, 한 젓가락에 에어컨 켜지는 맛이옵니다.`,
    raw: (f) => `무더운 날 산뜻한 ${f}, 입안에 바닷바람이 부옵니다.`,
    soup: (f) => `더운 날 ${f}? 이열치열, 땀 빼고 나면 세상이 시원해지옵니다.`,
    braised: (f) => `더위에 녹아내린 기운은 ${josa(f, "으로/로")} 다시 굳히시옵소서.`,
  },
  rainy: {
    pancake: (f) => `비 오는 날 ${josa(f, "을/를")} 안 드시면 빗님께 실례이옵니다.`,
    soup: (f) => `빗소리 깔아 두고 ${f} 국물 한 숟갈, 이것이 바로 힐링이옵니다.`,
    noodle: (f) => `비 오는 날 후루룩 ${f}, 빗소리와 박자가 딱 맞사옵니다.`,
    coldNoodle: (f) => `눅눅한 날엔 ${josa(f, "으로/로")} 속까지 뽀송하게 하시옵소서.`,
    fried: (f) => `빗소리도 자글자글, ${f}도 바삭바삭, 소리부터 맛있사옵니다.`,
  },
  sunny: {
    rice: (f) => `볕 좋은 날 ${f} 한 그릇이면 기분까지 꽉 차옵니다.`,
    coldNoodle: (f) => `해가 쨍하니 ${josa(f, "이/가")} 더 쨍하게 시원하옵니다.`,
    raw: (f) => `날도 맑고 ${f}도 맑으니 오늘은 맑음 두 배이옵니다.`,
  },
  cloudy: {
    soup: (f) => `하늘은 흐려도 ${f} 국물은 맑음이옵니다.`,
    pancake: (f) => `꾸물꾸물한 날엔 ${josa(f, "이/가")} 자꾸 말을 걸어오옵니다.`,
  },
};
const WEATHER_ONLY: Record<WeatherType, ((f: string) => string)[]> = {
  sunny: [(f) => `하늘도 맑고, ${f} 앞에 앉은 나리 얼굴도 맑사옵니다.`, (f) => `화창한 날엔 ${josa(f, "이/가")} 사진발도 잘 받사옵니다.`],
  cloudy: [(f) => `흐린 기분은 ${josa(f, "이/가")} 개게 해 드리옵니다.`, (f) => `해는 숨었어도 ${f} 맛은 숨지 않사옵니다.`],
  rainy: [(f) => `비는 우산이 막고, 허기는 ${josa(f, "이/가")} 막사옵니다.`, (f) => `궂은 날엔 ${f}만한 위로가 없사옵니다.`],
  hot: [(f) => `더위 먹지 마시고 ${josa(f, "을/를")} 드시옵소서.`, (f) => `무더운 날, ${josa(f, "이/가")} 체력 물약이 되어 드리옵니다.`],
  cold: [(f) => `날이 차니 ${josa(f, "으로/로")} 몸속에 난로를 켜시옵소서.`, (f) => `추위는 문밖에 두고 ${f}만 안으로 들이시옵소서.`],
};

const REGION_LINE: ((dish: string, r: string) => string)[] = [
  (d, r) => `${r}까지 오셔서 ${josa(d, "을/를")} 안 드시면 반칙이옵니다.`,
  (d, r) => `${r}에서는 ${d}, 이것이 국룰이옵니다.`,
];

function timeLine(hour: number): string[] {
  if (hour >= 5 && hour < 10) return ["아침밥은 하루치 기운의 선금이옵니다.", "아침을 거르면 점심이 두 배로 서운해하옵니다."];
  if (hour < 16 && hour >= 10) return ["점심을 잘 드셔야 오후를 버티시옵니다.", "맛있게 드시면 0칼로리, 소인이 보증하옵니다."];
  if (hour < 22 && hour >= 16) return ["오늘 하루 고생하셨으니 저녁은 상이옵니다.", "다이어트는 내일의 나리께 맡기시옵소서."];
  return ["야식은 맛있게 먹으면 0칼로리라 하옵니다. 소인은 못 들은 걸로 하겠사옵니다.", "밤이 깊었사옵니다. 가볍게 드시고 2차는 꿈에서 하시옵소서."];
}

/** "부족한 기운 → (지역 명물 또는 날씨×음식) → 시간대" 세 문장으로 짧게 엮는다. pick 으로 문장을 고른다 */
export function buildComment(c: CommentContext, pick: number): string {
  const p = Math.abs(pick);
  const at = <T,>(list: T[], salt: number) => list[(p + salt) % list.length];
  const f = c.foodName;
  const middle = c.region
    ? at(REGION_LINE, 1)(c.region.dish, c.region.label)
    : (PAIR[c.weather]?.[foodKind(f)] ?? at(WEATHER_ONLY[c.weather], 1))(f);
  return [at(OHANG_LINE[c.lacking], 0)(c), middle, at(timeLine(c.hour), 2)].join(" ");
}
