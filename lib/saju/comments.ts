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
    (c) => `${c.name} 나리, 오늘은 목(木) 기운이 살짝 모자라옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 싱그러운 목(木) 기운이 필요하옵니다.`,
    (c) => `${c.name} 나리, 푸른 목(木) 기운을 채워 기지개를 켤 날이옵니다.`,
  ],
  FIRE: [
    (c) => `${c.name} 나리, 오늘은 화(火) 기운이 식어 있사옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 따끈한 화(火) 기운이 필요하옵니다.`,
    (c) => `${c.name} 나리, 꺼져 가는 화(火) 기운에 불씨를 지필 날이옵니다.`,
  ],
  EARTH: [
    (c) => `${c.name} 나리, 오늘은 토(土) 기운이 얕사옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 든든한 토(土) 기운이 필요하옵니다.`,
    (c) => `${c.name} 나리, 흔들리는 중심을 토(土) 기운으로 다질 날이옵니다.`,
  ],
  METAL: [
    (c) => `${c.name} 나리, 오늘은 금(金) 기운이 무뎌져 있사옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 맑고 단단한 금(金) 기운이 필요하옵니다.`,
    (c) => `${c.name} 나리, 금(金) 기운을 벼려 생각을 또렷하게 할 날이옵니다.`,
  ],
  WATER: [
    (c) => `${c.name} 나리, 오늘은 수(水) 기운이 말라 있사옵니다.`,
    (c) => `오늘 일진 ${c.todayPillar}, 나리께는 촉촉한 수(水) 기운이 필요하옵니다.`,
    (c) => `${c.name} 나리, 수(水) 기운으로 마음을 차분히 적실 날이옵니다.`,
  ],
};

// 날씨 × 음식 종류. 맞는 칸이 없으면 날씨만 보는 문장을 쓴다
const PAIR: Partial<Record<WeatherType, Partial<Record<FoodKind, (f: string) => string>>>> = {
  cold: {
    soup: (f) => `이리 추운 날엔 ${f}의 뜨끈한 국물이 몸을 데워 주옵니다.`,
    noodle: (f) => `찬바람 부는 날, 김 오르는 ${josa(f, "이/가")} 제격이옵니다.`,
    coldNoodle: (f) => `추운 날 먹는 시원한 ${josa(f, "은/는")} 또 다른 별미이옵니다.`,
    porridge: (f) => `추운 날 따끈한 ${josa(f, "은/는")} 속까지 녹여 주옵니다.`,
    braised: (f) => `추운 날엔 뭉근히 익힌 ${josa(f, "이/가")} 그만이옵니다.`,
    grill: (f) => `추운 날, 불 앞에서 지글지글 익는 ${josa(f, "이/가")} 반갑사옵니다.`,
  },
  hot: {
    coldNoodle: (f) => `더위에 지친 날, 시원한 ${josa(f, "이/가")} 입맛을 되살려 주옵니다.`,
    raw: (f) => `무더운 날엔 산뜻한 ${josa(f, "이/가")} 한결 시원하옵니다.`,
    soup: (f) => `더운 날 ${josa(f, "은/는")} 이열치열, 땀 한 번 쭉 빼면 개운하옵니다.`,
    braised: (f) => `더위에 빠진 기운을 ${f}로 든든히 채우시옵소서.`,
  },
  rainy: {
    pancake: (f) => `비 오는 날엔 역시 지글지글 ${josa(f, "이/가")} 당기는 법이옵니다.`,
    soup: (f) => `빗소리 들으며 먹는 ${f} 국물은 각별하옵니다.`,
    noodle: (f) => `비 오는 날, 후루룩 ${f}만한 게 없사옵니다.`,
    coldNoodle: (f) => `눅눅한 날엔 시원한 ${josa(f, "이/가")} 속을 개운하게 해 주옵니다.`,
    fried: (f) => `빗소리처럼 바삭한 ${josa(f, "이/가")} 잘 어울리옵니다.`,
  },
  sunny: {
    rice: (f) => `볕 좋은 날, 한 그릇 ${josa(f, "이/가")} 산뜻하옵니다.`,
    coldNoodle: (f) => `볕 좋은 날, 시원한 ${josa(f, "이/가")} 딱 좋사옵니다.`,
    raw: (f) => `맑은 날엔 깔끔한 ${josa(f, "이/가")} 잘 어울리옵니다.`,
  },
  cloudy: {
    soup: (f) => `흐린 날엔 속을 데워 줄 ${josa(f, "이/가")} 좋사옵니다.`,
    pancake: (f) => `꾸물꾸물한 날엔 고소한 ${josa(f, "이/가")} 생각나옵니다.`,
  },
};
const WEATHER_ONLY: Record<WeatherType, ((f: string) => string)[]> = {
  sunny: [(f) => `날도 맑으니 ${josa(f, "으로/로")} 기분까지 환해지시옵소서.`, (f) => `화창한 날, ${josa(f, "이/가")} 입맛을 돋워 주옵니다.`],
  cloudy: [(f) => `하늘이 흐린 날엔 ${josa(f, "이/가")} 마음을 밝혀 주옵니다.`, (f) => `흐린 날의 헛헛함은 ${josa(f, "이/가")} 채워 드리옵니다.`],
  rainy: [(f) => `비 오는 날이라 ${f} 한 그릇이 더욱 반갑사옵니다.`, (f) => `궂은 날씨엔 ${f}만한 위로가 없사옵니다.`],
  hot: [(f) => `더위에 지치지 않게 ${josa(f, "으로/로")} 기운을 챙기시옵소서.`, (f) => `무더운 날, ${josa(f, "이/가")} 힘이 되어 드리옵니다.`],
  cold: [(f) => `날이 차니 ${josa(f, "으로/로")} 몸을 든든히 데우시옵소서.`, (f) => `추운 날엔 ${josa(f, "이/가")} 더욱 맛나옵니다.`],
};

const REGION_LINE: ((dish: string, r: string) => string)[] = [
  (d, r) => `마침 ${r}에 계시니, 본고장 ${josa(d, "을/를")} 맛보셔도 좋겠사옵니다.`,
  (d, r) => `${r} 하면 ${d}, 들르신 김에 한번 드셔 보시옵소서.`,
];

function timeLine(hour: number): string[] {
  if (hour >= 5 && hour < 10) return ["아침이니 속에 부담 없게 천천히 드시옵소서.", "든든한 아침이 하루를 여는 법이옵니다."];
  if (hour < 16 && hour >= 10) return ["오후를 버틸 점심, 든든히 채우시옵소서.", "점심 한 끼로 오후 기운까지 챙기시옵소서."];
  if (hour < 22 && hour >= 16) return ["오늘 하루 수고 많으셨사옵니다. 저녁은 넉넉히 드시옵소서.", "하루의 끝, 맛난 저녁으로 마무리하시옵소서."];
  return ["늦은 시각이니 과하지 않게 드시옵소서.", "밤이 깊었사옵니다. 가볍게 드시고 푹 쉬시옵소서."];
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
