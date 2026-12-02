// 지역 명물 — 지금 있는 곳(카카오 좌표→행정구역)의 본고장 음식.
// 음식 이름은 foods.ts 의 일반 음식(FOOD_DATA) 또는 지역 전용 음식(REGIONAL_FOOD_DATA) 것만.
// 추천에는 살짝만 반영한다(scoring.ts 의 region 비중). 뽑혔을 때 오날이 한마디로 알려 주는 정도.
// r1 = 시·도(앞 글자 일치), r2 = 시·군·구(앞 글자 일치). 둘 다 있으면 둘 다 맞아야 한다.

export interface Region {
  r1: string; // 예: 강원특별자치도
  r2: string; // 예: 춘천시
}

interface Specialty {
  r1?: string;
  r2?: string;
  label: string; // 말풍선에 쓰는 지역 이름
  foods: string[];
  dish?: Record<string, string>; // 본고장에서 부르는 이름 (예: 김밥 → 충무김밥)
}

export const SPECIALTIES: Specialty[] = [
  // 서울
  { r1: "서울", r2: "중구", label: "서울 중구(신당동·장충동·을지로)", foods: ["떡볶이", "족발", "냉면"], dish: { 냉면: "평양냉면" } },
  { r1: "서울", r2: "종로구", label: "종로(청진동·광장시장)", foods: ["해장국", "육회"], dish: { 육회: "광장시장 육회" } },
  { r1: "서울", r2: "마포구", label: "마포", foods: ["갈비"], dish: { 갈비: "마포갈비" } },
  { r1: "서울", r2: "관악구", label: "신림동", foods: ["순대", "순대볶음"], dish: { 순대볶음: "신림동 백순대(순대볶음)" } },
  // 인천·경기
  { r1: "인천", r2: "중구", label: "인천 중구", foods: ["짜장면", "쫄면"], dish: { 쫄면: "원조 쫄면" } },
  { r2: "수원", label: "수원", foods: ["갈비"], dish: { 갈비: "수원왕갈비" } },
  { r2: "의정부", label: "의정부", foods: ["부대찌개"] },
  { r2: "평택", label: "평택(송탄)", foods: ["부대찌개"] },
  { r2: "포천", label: "포천", foods: ["갈비"], dish: { 갈비: "이동갈비" } },
  { r2: "이천", label: "이천", foods: ["돌솥밥", "백반"], dish: { 돌솥밥: "이천 쌀 돌솥밥", 백반: "이천 쌀밥 정식(백반)" } },
  { r2: "용인", label: "용인(백암)", foods: ["순대"], dish: { 순대: "백암순대" } },
  { r2: "양평", label: "양평", foods: ["해장국"] },
  // 강원
  { r2: "춘천", label: "춘천", foods: ["닭갈비", "막국수"] },
  { r2: "강릉", label: "강릉", foods: ["순두부찌개", "오징어볶음", "장칼국수", "짬뽕순두부"], dish: { 순두부찌개: "초당순두부(순두부찌개)", 짬뽕순두부: "초당 짬뽕순두부" } },
  { r2: "속초", label: "속초", foods: ["순대", "물회"], dish: { 순대: "아바이순대" } },
  { r2: "평창", label: "평창", foods: ["막국수"], dish: { 막국수: "메밀막국수" } },
  { r2: "태백", label: "태백", foods: ["물닭갈비"] },
  { r2: "원주", label: "원주", foods: ["추어탕"] },
  // 충청
  { r1: "대전", label: "대전", foods: ["칼국수"] },
  { r2: "천안", label: "천안(병천)", foods: ["순대"], dish: { 순대: "병천순대" } },
  { r2: "서산", label: "서산", foods: ["게장"], dish: { 게장: "간장게장" } },
  { r2: "태안", label: "태안", foods: ["꽃게탕", "게장"], dish: { 게장: "간장게장" } },
  // 전라
  { r2: "전주", label: "전주", foods: ["비빔밥", "콩나물국밥"] },
  { r2: "군산", label: "군산", foods: ["짬뽕"] },
  { r2: "남원", label: "남원", foods: ["추어탕"] },
  { r2: "고창", label: "고창", foods: ["장어구이"], dish: { 장어구이: "풍천장어구이" } },
  { r1: "광주", label: "광주", foods: ["떡갈비"], dish: { 떡갈비: "송정 떡갈비" } },
  { r2: "담양", label: "담양", foods: ["떡갈비"] },
  { r2: "여수", label: "여수", foods: ["게장"], dish: { 게장: "게장백반" } },
  { r2: "목포", label: "목포", foods: ["홍어삼합"] },
  { r2: "보성", label: "벌교", foods: ["꼬막"] },
  { r2: "순천", label: "순천", foods: ["꼬막"] },
  { r2: "함평", label: "함평", foods: ["육회비빔밥"] },
  { r2: "영광", label: "영광", foods: ["생선구이"], dish: { 생선구이: "굴비구이" } },
  { r2: "완도", label: "완도", foods: ["죽"], dish: { 죽: "전복죽" } },
  { r2: "광양", label: "광양", foods: ["불고기"], dish: { 불고기: "광양불고기" } },
  // 경상
  { r1: "서울", r2: "광진구", label: "건대 양꼬치거리", foods: ["양꼬치"] },
  { r1: "서울", r2: "영등포구", label: "대림동", foods: ["양꼬치", "마라샹궈"] },
  { r2: "포항", label: "포항", foods: ["물회"] },
  { r2: "서천", label: "서천(마량)", foods: ["쭈꾸미볶음"] },
  { r2: "신안", label: "흑산도·신안", foods: ["홍어삼합"] },
  { r2: "나주", label: "나주", foods: ["홍어삼합", "나주곰탕"] },
  { r1: "부산", label: "부산", foods: ["돼지국밥", "밀면", "어묵탕", "낙곱새"] },
  { r1: "대구", label: "대구", foods: ["막창", "갈비찜"], dish: { 갈비찜: "동인동 찜갈비" } },
  { r2: "울주", label: "언양", foods: ["불고기"], dish: { 불고기: "언양불고기" } },
  { r2: "안동", label: "안동", foods: ["찜닭"] },
  { r2: "창원", label: "마산", foods: ["아귀찜"] },
  { r2: "진주", label: "진주", foods: ["비빔밥", "냉면"] },
  { r2: "통영", label: "통영", foods: ["김밥", "굴보쌈"], dish: { 김밥: "충무김밥" } },
  { r2: "밀양", label: "밀양", foods: ["돼지국밥"] },
  { r2: "하동", label: "하동", foods: ["조개탕"], dish: { 조개탕: "재첩국(조개탕)" } },
  // 제주
  { r1: "제주", label: "제주", foods: ["생선구이", "생선조림", "삼겹살", "고기국수"], dish: { 생선구이: "고등어구이", 생선조림: "갈치조림", 삼겹살: "흑돼지 삼겹살" } },
  { r1: "제주", r2: "서귀포", label: "모슬포", foods: ["방어회"], dish: { 방어회: "대방어회" } },
];

/** 이 지역의 명물 목록 (없으면 빈 배열) */
export function specialtiesIn(region: Region | null): Specialty[] {
  if (!region) return [];
  return SPECIALTIES.filter((s) => (!s.r1 || region.r1.startsWith(s.r1)) && (!s.r2 || region.r2.startsWith(s.r2)));
}

/** 이 음식이 지금 지역의 명물이면 { 지역 이름, 본고장 이름 } */
export function specialtyOf(region: Region | null, food: string): { label: string; dish: string } | null {
  const s = specialtiesIn(region).find((x) => x.foods.includes(food));
  return s ? { label: s.label, dish: s.dish?.[food] ?? food } : null;
}

/** 좌표 → 행정구역 (카카오). 키가 없거나 실패하면 null — 지역 요소만 빠지고 추천은 그대로 된다 */
export async function regionAt(lat: number, lon: number): Promise<Region | null> {
  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) return null;
  try {
    const r = await fetch(`https://dapi.kakao.com/v2/local/geo/coord2regioncode.json?x=${lon}&y=${lat}`, {
      headers: { Authorization: `KakaoAK ${key}` },
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) return null;
    const j = (await r.json()) as { documents?: { region_type: string; region_1depth_name: string; region_2depth_name: string }[] };
    const d = j.documents?.find((x) => x.region_type === "H") ?? j.documents?.[0];
    return d ? { r1: d.region_1depth_name, r2: d.region_2depth_name } : null;
  } catch {
    return null;
  }
}
