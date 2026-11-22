// 오늘의 운세 5종 — 일간 기준 오행 관계(비겁·식상·재성·관성·인성) + 오늘 일진까지 더한 기운으로 점수를 매기고,
// 점수 구간(높음·보통·낮음)에 맞는 문구를 고른다. 같은 사람·같은 날이면 늘 같은 결과.
// 사주 명리를 흉내 낸 재미 콘텐츠이며 예측 근거가 아니다.

export type Ohang = "WOOD" | "FIRE" | "EARTH" | "METAL" | "WATER";
export type FortuneKey = "love" | "study" | "relation" | "wealth" | "health";

export interface FortuneInput {
  dayMaster: Ohang; // 일간 오행
  gender: "남" | "여";
  todayScores: Record<Ohang, number>; // 타고난 기운 + 오늘 일진
  seed: string; // 사람·날짜 고유값 (예: 생일 + 오늘 날짜)
}

export interface FortuneSub {
  label: string;
  score: number; // 1~5
  text: string;
}
export interface FortuneResult {
  key: FortuneKey;
  label: string;
  score: number; // 1~5, 하위 지표 평균
  summary: string;
  subs: FortuneSub[];
}

export const FORTUNE_KEYS: FortuneKey[] = ["love", "study", "relation", "wealth", "health"];
export const FORTUNE_META: Record<FortuneKey, { label: string; desc: string }> = {
  love: { label: "연애운", desc: "인연·설렘·관계의 흐름" },
  study: { label: "학업운", desc: "집중·이해·시험의 기운" },
  relation: { label: "관계운", desc: "친구·동료와의 어울림" },
  wealth: { label: "재물운", desc: "돈의 들고 남" },
  health: { label: "건강운", desc: "몸과 마음의 컨디션" },
};

// 상생: 목→화→토→금→수→목, 상극: 목→토→수→화→금→목
const GEN: Record<Ohang, Ohang> = { WOOD: "FIRE", FIRE: "EARTH", EARTH: "METAL", METAL: "WATER", WATER: "WOOD" };
const CTRL: Record<Ohang, Ohang> = { WOOD: "EARTH", EARTH: "WATER", WATER: "FIRE", FIRE: "METAL", METAL: "WOOD" };
const ALL: Ohang[] = ["WOOD", "FIRE", "EARTH", "METAL", "WATER"];

type Rel = "same" | "output" | "wealth" | "officer" | "resource" | "romance" | "balance" | "luck" | Ohang;
type Spec = [label: string, weights: Partial<Record<Rel, number>>, high: string, mid: string, low: string];

const SPECS: Record<FortuneKey, Spec[]> = {
  love: [
    ["인연지수", { romance: 1 }, "새로운 인연이 닿기 좋은 날이옵니다. 우연히 마주친 이에게 먼저 말을 건네 보시오.", "인연의 문이 반쯤 열려 있사옵니다. 늘 보던 사람에게서 새 모습을 발견할 수 있사옵니다.", "오늘은 인연이 조용히 쉬어 가는 날이옵니다. 서두르지 말고 내 마음부터 돌보시오."],
    ["설렘온도", { output: 1 }, "가슴이 두근거리는 순간이 자주 찾아오옵니다. 좋은 감정은 아끼지 말고 표현하시오.", "잔잔한 설렘이 이어지는 날이옵니다. 작은 칭찬 한마디가 분위기를 데워 주옵니다.", "마음이 다소 덤덤한 날이옵니다. 억지로 들뜨기보다 편안함을 즐기시오."],
    ["진심깊이", { resource: 1 }, "나의 진심이 상대에게 고스란히 전해지옵니다. 솔직한 말 한마디가 큰 힘이 되옵니다.", "마음이 전해지기까지 조금 시간이 걸리옵니다. 말보다 행동으로 보여 주시오.", "말이 엇갈려 오해가 생기기 쉽사옵니다. 중요한 이야기는 내일로 미루시오."],
    ["안정지수", { balance: 1 }, "관계가 편안하고 든든하게 흘러가옵니다. 함께하는 일상의 소중함을 느껴 보시오.", "대체로 무난하나 작은 일에 마음이 흔들릴 수 있사옵니다. 한 박자 쉬고 답하시오.", "감정이 출렁이기 쉬운 날이옵니다. 다툼이 생기면 먼저 숨을 고르시오."],
    ["타이밍운", { luck: 1 }, "좋은 기회가 제때 찾아오는 날이옵니다. 마음에 둔 약속이 있다면 오늘 잡아 보시오.", "기회가 오고 가는 날이옵니다. 상대의 신호에 귀를 기울이시오.", "때가 조금 엇나가는 날이옵니다. 고백이나 큰 결정은 다음으로 미루시오."],
  ],
  study: [
    ["집중력", { resource: 0.6, same: 0.4 }, "머리가 맑아 몰입이 잘 되는 날이옵니다. 어려운 과목을 오늘 붙잡으시오.", "집중이 들쭉날쭉하옵니다. 짧게 끊어 공부하고 자주 쉬시오.", "잡생각이 많아지는 날이옵니다. 휴대폰을 멀리 두고 자리를 정돈하시오."],
    ["이해력", { output: 0.6, resource: 0.4 }, "새로운 내용이 술술 이해되는 날이옵니다. 진도를 한 걸음 더 나가 보시오.", "차근차근 보면 충분히 이해되옵니다. 모르는 것은 바로 물어보시오.", "글이 눈에 잘 들어오지 않사옵니다. 오늘은 복습 위주로 하시오."],
    ["기억력", { resource: 0.5, balance: 0.5 }, "본 것이 오래 남는 날이옵니다. 외울 것은 오늘 몰아서 외우시오.", "반복하면 머리에 남는 날이옵니다. 자기 전 한 번 더 훑어보시오.", "깜빡하기 쉬운 날이옵니다. 중요한 것은 꼭 적어 두시오."],
    ["끈기", { officer: 0.6, same: 0.4 }, "끝까지 밀고 나가는 힘이 넘치옵니다. 미뤄 둔 과제를 오늘 마무리하시오.", "의지가 있으나 쉽게 지칠 수 있사옵니다. 작은 목표부터 하나씩 이루시오.", "쉽게 지루해지는 날이옵니다. 장소를 바꾸면 기운이 돌아오옵니다."],
    ["시험운", { luck: 0.6, officer: 0.4 }, "아는 만큼, 혹은 그 이상이 나오는 날이옵니다. 자신감을 갖고 임하시오.", "실력대로 결과가 나오는 날이옵니다. 아는 문제부터 차분히 푸시오.", "실수가 나오기 쉬운 날이옵니다. 답안을 한 번 더 확인하시오."],
  ],
  relation: [
    ["친화력", { same: 0.6, output: 0.4 }, "사람들이 절로 다가오는 날이옵니다. 모임이 있다면 즐겁게 어울리시오.", "편한 사람들과 무난하게 지내는 날이옵니다. 먼저 안부를 건네 보시오.", "혼자 있고 싶은 마음이 드는 날이옵니다. 무리한 약속은 잡지 마시오."],
    ["소통력", { output: 1 }, "말이 잘 통하고 뜻이 잘 전해지옵니다. 미뤄 둔 이야기를 꺼내기 좋사옵니다.", "대화는 무난하나 말끝을 조심하시오. 듣는 시간을 조금 더 늘리시오.", "말이 엇나가기 쉬운 날이옵니다. 메시지는 보내기 전에 한 번 더 읽으시오."],
    ["신뢰도", { resource: 0.5, officer: 0.5 }, "주변의 믿음이 두터운 날이옵니다. 부탁을 하거나 받기에 좋사옵니다.", "약속을 지키면 신뢰가 쌓이는 날이옵니다. 작은 약속도 꼭 챙기시오.", "오해를 사기 쉬운 날이옵니다. 확실하지 않은 말은 아끼시오."],
    ["배려심", { balance: 0.5, resource: 0.5 }, "상대의 마음을 잘 헤아리는 날이옵니다. 작은 배려가 큰 고마움으로 돌아오옵니다.", "내 일에 바빠 주변을 놓치기 쉽사옵니다. 한 번쯤 고개를 들어 살피시오.", "예민해져 날이 서기 쉬운 날이옵니다. 서운한 말은 하루 묵혀 두시오."],
    ["화합지수", { balance: 0.6, same: 0.4 }, "여럿이 함께하는 일이 술술 풀리옵니다. 협업과 모임에 좋은 날이옵니다.", "의견이 갈려도 곧 맞춰지옵니다. 한발 양보하면 일이 빨라지옵니다.", "의견 충돌이 생기기 쉽사옵니다. 오늘은 큰 결정을 혼자 내리지 마시오."],
  ],
  wealth: [
    ["금전운", { wealth: 1 }, "돈의 흐름이 좋은 날이옵니다. 미뤄 둔 정산이나 받을 돈을 챙기시오.", "들어오는 만큼 나가는 날이옵니다. 계획한 범위 안에서 쓰시오.", "돈이 새기 쉬운 날이옵니다. 오늘은 지갑을 단단히 여미시오."],
    ["수입운", { output: 0.5, wealth: 0.5 }, "노력한 만큼 보상이 따르는 날이옵니다. 일과 부업에 힘을 실어 보시오.", "꾸준함이 수입으로 이어지옵니다. 당장보다 길게 보시오.", "결과가 늦게 나타나는 날이옵니다. 조급해하지 말고 씨를 뿌려 두시오."],
    ["지출관리", { officer: 0.6, balance: 0.4 }, "씀씀이를 잘 다스리는 날이옵니다. 가계부를 정리하기 좋사옵니다.", "필요한 소비와 충동구매가 섞이는 날이옵니다. 장바구니에 하루 묵혀 두시오.", "충동구매의 유혹이 큰 날이옵니다. 큰 결제는 내일로 미루시오."],
    ["투자감각", { output: 0.5, resource: 0.5 }, "판단이 날카로운 날이옵니다. 공부해 둔 것을 차분히 점검해 보시오.", "정보는 많으나 확신은 부족하옵니다. 남의 말보다 내 기준을 따르시오.", "판단이 흐려지기 쉬운 날이옵니다. 새로운 투자는 쉬어 가시오."],
    ["횡재운", { luck: 0.7, wealth: 0.3 }, "뜻밖의 작은 행운이 찾아오옵니다. 쿠폰이나 이벤트를 놓치지 마시오.", "소소한 덤이 따르는 날이옵니다. 큰 기대보다 작은 기쁨을 누리시오.", "요행보다 실속을 챙길 날이옵니다. 확실한 것에만 마음을 두시오."],
  ],
  health: [
    ["활력", { same: 0.5, resource: 0.5 }, "기운이 넘치는 날이옵니다. 가벼운 운동으로 몸을 깨우시오.", "무난한 컨디션이옵니다. 점심 뒤 짧게 걸으면 오후가 가볍사옵니다.", "몸이 쉽게 지치는 날이옵니다. 일정을 줄이고 일찍 쉬시오."],
    ["소화력", { EARTH: 1 }, "속이 편안한 날이옵니다. 먹고 싶던 수라를 즐기시오.", "과식만 피하면 무탈하옵니다. 천천히 꼭꼭 씹어 드시오.", "속이 더부룩해지기 쉽사옵니다. 따뜻하고 순한 음식을 드시오."],
    ["수면질", { WATER: 1 }, "깊은 잠을 이루기 좋은 날이옵니다. 평소보다 조금 일찍 누워 보시오.", "잠이 얕을 수 있사옵니다. 자기 전 화면을 멀리하시오.", "잠을 설치기 쉬운 날이옵니다. 늦은 카페인은 피하시오."],
    ["마음안정", { balance: 1 }, "마음이 고요하고 단단한 날이옵니다. 하고 싶던 일을 차분히 시작하시오.", "작은 일에 마음이 흔들릴 수 있사옵니다. 깊게 숨을 쉬어 보시오.", "스트레스가 쌓이기 쉬운 날이옵니다. 좋아하는 일로 머리를 식히시오."],
    ["회복력", { resource: 0.6, balance: 0.4 }, "피로가 금세 풀리는 날이옵니다. 쉬는 만큼 기운이 차오르옵니다.", "회복에 시간이 조금 걸리옵니다. 물을 자주 마시시오.", "피로가 쌓여 있사옵니다. 오늘만큼은 푹 쉬는 것이 보약이옵니다."],
  ],
};

const SUMMARY = {
  high: (l: string) => `${l}이 활짝 핀 날이옵니다`,
  mid: (l: string) => `${l}이 무난히 흐르는 날이옵니다`,
  low: (l: string) => `${l}을 아껴 써야 할 날이옵니다`,
};

/** 문자열 → 0~1 난수 (FNV-1a) */
function rand(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 0xffffffff;
}

export function computeFortunes(input: FortuneInput, keys: FortuneKey[] = FORTUNE_KEYS): FortuneResult[] {
  const d = input.dayMaster;
  const total = ALL.reduce((a, k) => a + Math.max(0, input.todayScores[k] ?? 0), 0) || 1;
  // r = 그 기운의 비중 ÷ 평균(1/5). 1 이면 평균, 2 면 두 배
  const r = (k: Ohang) => (Math.max(0, input.todayScores[k] ?? 0) / total) * 5;
  const officer = ALL.find((x) => CTRL[x] === d)!;
  const resource = ALL.find((x) => GEN[x] === d)!;
  const shares = ALL.map((k) => r(k) / 5);
  const std = Math.sqrt(shares.reduce((a, s) => a + (s - 0.2) ** 2, 0) / 5);
  const rel: Record<Rel, number> = {
    same: r(d),
    output: r(GEN[d]),
    wealth: r(CTRL[d]),
    officer: r(officer),
    resource: r(resource),
    romance: input.gender === "남" ? r(CTRL[d]) : r(officer),
    balance: Math.max(0, 2 - std * 10), // 고르게 퍼질수록 높다 (std 0.1 ≈ 평균)
    luck: 1,
    WOOD: r("WOOD"), FIRE: r("FIRE"), EARTH: r("EARTH"), METAL: r("METAL"), WATER: r("WATER"),
  };

  return keys.map((key) => {
    const subs = SPECS[key].map(([label, weights, high, mid, low]) => {
      const entries = Object.entries(weights) as [Rel, number][];
      const wsum = entries.reduce((a, [, w]) => a + w, 0);
      const x = entries.reduce((a, [k, w]) => a + rel[k] * w, 0) / wsum;
      const jitter = (rand(`${input.seed}|${key}|${label}`) - 0.5) * (weights.luck ? 3 : 1.4);
      const score = Math.min(5, Math.max(1, Math.round(3 + (x - 1) * 1.6 + jitter)));
      return { label, score, text: score >= 4 ? high : score === 3 ? mid : low };
    });
    const avg = subs.reduce((a, s) => a + s.score, 0) / subs.length;
    const label = FORTUNE_META[key].label;
    return {
      key,
      label,
      score: Math.round(avg),
      summary: avg >= 3.6 ? SUMMARY.high(label) : avg >= 2.6 ? SUMMARY.mid(label) : SUMMARY.low(label),
      subs,
    };
  });
}
