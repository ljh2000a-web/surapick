// 못 먹는 음식 — 알레르기·식성 분류와 직접 적은 단어로 추천 후보를 뺀다 (클라이언트·서버 같이 씀).
// shortcut: 음식 '이름'으로만 거른다(재료 표가 없음). 육수·소스에 숨은 재료는 못 잡는다 — 재료 데이터를 만들면 그걸로 바꿀 것.

export const AVOID_CATS: { key: string; label: string; re: RegExp }[] = [
  { key: "pork", label: "돼지고기", re: /보쌈|제육|부대찌개|감자탕|곱창|순대|돼지|삼겹살|족발|막창|돈까스|카츠|탕수육|꿔바로우|김치찜|낙곱새|함박|떡갈비|라멘|만두|해장국|고기국수|굴보쌈/ },
  { key: "beef", label: "소고기", re: /불고기|육개장|샤브샤브|스테이크|설렁탕|(?<!닭)갈비|규동|소고기|육회|곰탕|떡갈비|함박|해장국|쌀국수|낙곱새|곱창|막창|햄버거|우거지국/ },
  { key: "chicken", label: "닭고기", re: /닭|치킨|삼계탕|야키토리|깐풍기/ },
  { key: "fish", label: "생선", re: /생선|장어|초밥|(?<!육)회|어묵|동태|알탕|매운탕|아귀|추어탕|참치|광어|방어|홍어|포케/ },
  { key: "shellfish", label: "새우·게", re: /꽃게|게장|새우|튀김|텐동|해물|짬뽕|알탕/ },
  { key: "mollusk", label: "조개·굴·오징어", re: /조개|꼬막|굴보쌈|골뱅이|오징어|쭈꾸미|낙곱새|해물|짬뽕|타코야키|물회/ },
  { key: "wheat", label: "밀가루", re: /면|국수|라면|라멘|우동|소바|파스타|짬뽕|수제비|만두|떡볶이|부대찌개|돈까스|카츠|튀김|텐동|탕수육|깐풍기|꿔바로우|치킨|닭강정|피자|햄버거|토스트|샌드위치|밥버거|오코노미야키|타코야키|케이크|빵|모듬전/ },
  { key: "dairy", label: "우유·유제품", re: /크림|리조또|피자|치즈|라떼|아이스크림|요거트|케이크|빙수|스무디/ },
  { key: "egg", label: "달걀", re: /오므라이스|토스트|김밥|카츠동|볶음밥|돈까스|케이크|빵|덮밥/ },
  { key: "spicy", label: "매운 음식", re: /마라|마파|떡볶이|짬뽕|닭갈비|닭도리탕|제육|낙곱새|쭈꾸미|오징어볶음|매운|육개장|김치찜|부대찌개|비빔냉면|쫄면|아귀찜|닭발|순두부|훠궈|골뱅이무침|장칼국수|꽃게탕|알탕/ },
  { key: "raw", label: "날것(회)", re: /초밥|회|포케|게장|홍어/ },
];

export interface Avoid { cats: string[]; words: string[] }

/** 이 음식을 빼야 하나 */
export function isAvoided(name: string, a: Avoid | null | undefined): boolean {
  if (!a) return false;
  const n = name.replace(/\s+/g, "");
  return AVOID_CATS.some((c) => a.cats.includes(c.key) && c.re.test(n)) || a.words.some((w) => w && n.includes(w));
}

/** 들어온 값(사용자 기기·요청 본문)을 믿지 않고 정리한다 */
export function cleanAvoid(v: unknown): Avoid {
  const o = (v && typeof v === "object" ? v : {}) as { cats?: unknown; words?: unknown };
  const keys = new Set(AVOID_CATS.map((c) => c.key));
  const cats = Array.isArray(o.cats) ? o.cats.filter((k): k is string => typeof k === "string" && keys.has(k)) : [];
  const words = Array.isArray(o.words)
    ? o.words.filter((w): w is string => typeof w === "string").map((w) => w.replace(/\s+/g, "").slice(0, 10)).filter((w) => w.length >= 1).slice(0, 20)
    : [];
  return { cats, words };
}
