// 오행별 음식 데이터 — 프로토타입 원본 그대로 이관 (이미지 /public/images/food/*.png)
import type { Ohang } from "./engine";

export type WeatherType = "sunny" | "cloudy" | "rainy" | "hot" | "cold";

export type Meal = "lunch" | "dinner";

export interface FoodItem {
  name: string;
  image: string;
  weatherBonus: WeatherType[];
  /** 더 어울리는 끼니. 없으면 점심·저녁 모두 무난 */
  meal?: Meal;
  /** 제철 달(1~12). 있으면 이 달에만 추천한다 (예: 굴보쌈 11~2월). 없으면 사계절 */
  months?: number[];
}

export const FOOD_DATA: Record<Ohang, FoodItem[]> = {
  WOOD: [
    { name: "비빔밥", image: "/images/food/bibimbap.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "샐러드", image: "/images/food/salad.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "청국장", image: "/images/food/cheonggukjang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "보쌈", image: "/images/food/bossam.webp", weatherBonus: ["cold", "cloudy", "rainy"], meal: "dinner" },
    { name: "콩나물국밥", image: "/images/food/kongnamulgukbap.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "쌈밥", image: "/images/food/ssambap.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "잡채", image: "/images/food/japchae.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "육개장", image: "/images/food/yukgaejang.webp", weatherBonus: ["cold", "rainy"] },
    { name: "미역국", image: "/images/food/miyeokguk.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "우거지국", image: "/images/food/ugeojiguk.webp", weatherBonus: ["cold", "rainy"] },
    { name: "백반", image: "/images/food/baekban.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "돌솥밥", image: "/images/food/sotbap.webp", weatherBonus: ["cold", "cloudy"] },
    // 양식
    { name: "리조또", image: "/images/food/risotto.webp", weatherBonus: ["cold", "cloudy"] },
    // 일식
    { name: "소바", image: "/images/food/soba.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    // 중식
    { name: "죽", image: "/images/food/jeonbokjuk.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    // 12/3 추가
    { name: "쌀국수", image: "/images/food/ssalguksu.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "샤브샤브", image: "/images/food/shabushabu.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner" },
    { name: "샌드위치", image: "/images/food/sandwich.webp", weatherBonus: ["sunny", "hot"], meal: "lunch" },
  ],
  FIRE: [
    { name: "마라탕", image: "/images/food/maratang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "불고기", image: "/images/food/bulgogi.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "김치찌개", image: "/images/food/kimchijjigae.webp", weatherBonus: ["cold", "rainy"] },
    { name: "제육볶음", image: "/images/food/jeyukbokkeum.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "순두부찌개", image: "/images/food/sundubujjigae.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "떡볶이", image: "/images/food/tteokbokki.webp", weatherBonus: ["rainy", "cloudy"] },
    { name: "라면", image: "/images/food/ramyeon.webp", weatherBonus: ["cold", "rainy"], meal: "lunch" },
    { name: "부대찌개", image: "/images/food/budaejjigae.webp", weatherBonus: ["cold", "rainy"] },
    { name: "닭갈비", image: "/images/food/dakgalbi.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner" },
    { name: "닭도리탕", image: "/images/food/dakdoritang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "감자탕", image: "/images/food/gamjatang.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "dinner" },
    { name: "짬뽕", image: "/images/food/jjamppong.webp", weatherBonus: ["cold", "rainy"], meal: "lunch" },
    { name: "오징어볶음", image: "/images/food/ojingeobokkeum.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "곱창", image: "/images/food/gopchang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "아귀찜", image: "/images/food/agujjim.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "해장국", image: "/images/food/haejangguk.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    // 양식
    { name: "스테이크", image: "/images/food/steak.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "토마토파스타", image: "/images/food/pasta.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    // 일식
    { name: "라멘", image: "/images/food/ramen.webp", weatherBonus: ["cold", "rainy"], meal: "lunch" },
    { name: "커리", image: "/images/food/curry.webp", weatherBonus: ["sunny", "cloudy", "rainy"], meal: "lunch" },
    { name: "오코노미야키", image: "/images/food/okonomiyaki.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    // 중식
    { name: "마파두부", image: "/images/food/mapo.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "깐풍기", image: "/images/food/kkanpunggi.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "훠궈", image: "/images/food/hotpot.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    // 12/3 추가
    { name: "김치찜", image: "/images/food/kimchijjim.webp", weatherBonus: ["cold", "rainy"] },
    { name: "쭈꾸미볶음", image: "/images/food/jjukkumibokkeum.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "마라샹궈", image: "/images/food/maraxiangguo.webp", weatherBonus: ["cold", "cloudy"] },
    { name: "순대볶음", image: "/images/food/sundaebokkeum.webp", weatherBonus: ["cloudy", "rainy"], meal: "dinner" },
    { name: "오리주물럭", image: "/images/food/orijumulleok.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner" },
    { name: "닭발", image: "/images/food/dakbal.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "낙곱새", image: "/images/food/nakgopsae.webp", weatherBonus: ["cold", "cloudy"] },
  ],
  EARTH: [
    { name: "된장찌개", image: "/images/food/doenjangjjigae.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "덮밥", image: "/images/food/beefbowl.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "김치볶음밥", image: "/images/food/kimchibokkeumbap.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "설렁탕", image: "/images/food/seolleongtang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "수제비", image: "/images/food/sujebi.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "김밥", image: "/images/food/gimbap.webp", weatherBonus: ["sunny", "cloudy", "hot"], meal: "lunch" },
    { name: "떡국", image: "/images/food/tteokguk.webp", weatherBonus: ["cold", "cloudy"], meal: "lunch" },
    { name: "만두국", image: "/images/food/manduguk.webp", weatherBonus: ["cold", "rainy"], meal: "lunch" },
    { name: "삼계탕", image: "/images/food/samgyetang.webp", weatherBonus: ["hot", "sunny"] },
    { name: "짜장면", image: "/images/food/jjajangmyeon.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "탕수육", image: "/images/food/tangsuyuk.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "돼지국밥", image: "/images/food/dwaejigukbap.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "순대국밥", image: "/images/food/sundaegukbap.webp", weatherBonus: ["cold", "rainy"] },
    { name: "갈비찜", image: "/images/food/galbijjim.webp", weatherBonus: ["cold", "cloudy"] },
    { name: "추어탕", image: "/images/food/chuotang.webp", weatherBonus: ["cold", "rainy"] },
    // 양식
    { name: "햄버거", image: "/images/food/hamburger.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "필라프", image: "/images/food/pilaf.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "오므라이스", image: "/images/food/omurice.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    // 일식
    { name: "규동", image: "/images/food/gyudon.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "카츠동", image: "/images/food/katsudon.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    // 중식
    { name: "볶음밥", image: "/images/food/chahan.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "만두", image: "/images/food/jiaozi.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    // 12/3 추가
    { name: "갈비탕", image: "/images/food/galbitang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "함박스테이크", image: "/images/food/hambakstake.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "토스트", image: "/images/food/toast.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "밥버거", image: "/images/food/bapburger.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
  ],
  METAL: [
    { name: "돈까스", image: "/images/food/donkatsu.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "삼겹살", image: "/images/food/samgyeopsal.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "생선구이", image: "/images/food/grilledfish.webp", weatherBonus: ["hot", "sunny"] },
    { name: "치킨", image: "/images/food/chicken.webp", weatherBonus: ["sunny", "cloudy", "rainy"], meal: "dinner" },
    { name: "갈비", image: "/images/food/galbi.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "양념치킨", image: "/images/food/yangnyeomchicken.webp", weatherBonus: ["sunny", "cloudy", "rainy"], meal: "dinner" },
    { name: "후라이드치킨", image: "/images/food/friedchicken.webp", weatherBonus: ["sunny", "cloudy", "rainy"], meal: "dinner" },
    { name: "닭강정", image: "/images/food/dakgangjeong.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "족발", image: "/images/food/jokbal.webp", weatherBonus: ["cold", "cloudy", "rainy"], meal: "dinner" },
    { name: "순대", image: "/images/food/sundae.webp", weatherBonus: ["cold", "cloudy"] },
    { name: "찜닭", image: "/images/food/jjimdak.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "떡갈비", image: "/images/food/tteokgalbi.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "생선조림", image: "/images/food/saengseon.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "닭꼬치", image: "/images/food/dakkochi.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "막창", image: "/images/food/makchang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "튀김", image: "/images/food/twikim.webp", weatherBonus: ["rainy", "cloudy"] },
    { name: "모듬전", image: "/images/food/modeumjeon.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "장어구이", image: "/images/food/jangeo.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    // 양식
    { name: "피자", image: "/images/food/pizza.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    // 일식
    { name: "야키토리", image: "/images/food/yakitori.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "타코야키", image: "/images/food/takoyaki.webp", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "꿔바로우", image: "/images/food/ganpung.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    // 12/3 추가
    { name: "텐동", image: "/images/food/tendon.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "양꼬치", image: "/images/food/yangkkochi.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner" },
    { name: "육회", image: "/images/food/yukhoe.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    { name: "간장치킨", image: "/images/food/ganjangchicken.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "소고기구이", image: "/images/food/sogogigui.webp", weatherBonus: ["sunny", "cloudy", "cold"], meal: "dinner" },
  ],
  WATER: [
    { name: "냉면", image: "/images/food/naengmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "칼국수", image: "/images/food/kalguksu.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "해물탕", image: "/images/food/haemultang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "초밥", image: "/images/food/sushi.webp", weatherBonus: ["hot", "sunny", "cloudy"] },
    { name: "회덮밥", image: "/images/food/hoedeopbap.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "막국수", image: "/images/food/makguksu.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "빙수", image: "/images/food/bingsu.webp", weatherBonus: ["hot", "sunny"], months: [5, 6, 7, 8, 9] },
    { name: "콩국수", image: "/images/food/kongguksu.webp", weatherBonus: ["hot", "sunny"], meal: "lunch", months: [6, 7, 8] },
    { name: "비빔냉면", image: "/images/food/bibimnaengmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "꽃게탕", image: "/images/food/kkotgetang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner", months: [3, 4, 5, 6, 9, 10, 11] },
    { name: "조개탕", image: "/images/food/jogaetang.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "dinner" },
    { name: "골뱅이무침", image: "/images/food/golbaengi.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    { name: "꼬막", image: "/images/food/kkomak.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner", months: [11, 12, 1, 2, 3] },
    { name: "게장", image: "/images/food/rawcrab.webp", weatherBonus: ["hot", "sunny"] },
    { name: "어묵탕", image: "/images/food/eomuk.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "dinner" },
    { name: "굴보쌈", image: "/images/food/bossamseat.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner", months: [11, 12, 1, 2] },
    // 양식
    { name: "크림파스타", image: "/images/food/creamspag.webp", weatherBonus: ["cold", "cloudy"], meal: "lunch" },
    { name: "포케", image: "/images/food/salmonbowl.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    // 일식
    { name: "우동", image: "/images/food/udon.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    // 중식
    // 12/3 추가
    { name: "잔치국수", image: "/images/food/janchiguksu.webp", weatherBonus: ["cloudy", "rainy", "cold"], meal: "lunch" },
    { name: "쫄면", image: "/images/food/jjolmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "물회", image: "/images/food/mulhoe.webp", weatherBonus: ["hot", "sunny"], months: [6, 7, 8, 9] },
    { name: "동태찌개", image: "/images/food/dongtaejjigae.webp", weatherBonus: ["cold", "rainy"] },
    { name: "광어회", image: "/images/food/gwangeohoe.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "참치회", image: "/images/food/chamchihoe.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "방어회", image: "/images/food/bangeohoe.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner", months: [11, 12, 1, 2] },
    { name: "홍어삼합", image: "/images/food/hongeosamhap.webp", weatherBonus: ["cloudy", "cold"], meal: "dinner" },
    { name: "알탕", image: "/images/food/altang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "매운탕", image: "/images/food/maeuntang.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "dinner" },
  ],
};

// 지역 전용 — 그 지역(regional.ts SPECIALTIES)에 있을 때만 추천 풀에 들어간다. 평소 목록·음식 사주풀이에는 안 나온다.
export const REGIONAL_FOOD_DATA: Record<Ohang, FoodItem[]> = {
  WOOD: [
    { name: "육회비빔밥", image: "/images/food/yukhoebibimbap.webp", weatherBonus: ["sunny", "hot"], meal: "lunch" },
  ],
  FIRE: [
    { name: "짬뽕순두부", image: "/images/food/jjamppongsundubu.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "물닭갈비", image: "/images/food/muldakgalbi.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
  ],
  EARTH: [
    { name: "나주곰탕", image: "/images/food/najugomtang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "고기국수", image: "/images/food/gogiguksu.webp", weatherBonus: ["cold", "cloudy", "rainy"], meal: "lunch" },
  ],
  METAL: [
  ],
  WATER: [
    { name: "장칼국수", image: "/images/food/jangkalguksu.webp", weatherBonus: ["cold", "rainy"], meal: "lunch" },
    { name: "밀면", image: "/images/food/milmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
  ],
};

// 식후 디저트(종류별) — 결과 화면 아래에 1개. 밥과 같은 '부족한 오행' + 날씨·제철로 고른다 (recommend.ts pickDessert)
export const DESSERT_DATA: Record<Ohang, FoodItem[]> = {
  WOOD: [
    { name: "말차 디저트", image: "/images/food/dessert_matcha.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "에이드", image: "/images/food/dessert_ade.webp", weatherBonus: ["hot", "sunny"] },
    { name: "차", image: "/images/food/dessert_tea.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
  ],
  FIRE: [
    { name: "초코 디저트", image: "/images/food/dessert_choco.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "겨울 간식", image: "/images/food/dessert_winter.webp", weatherBonus: ["cold"], months: [11, 12, 1, 2, 3] },
    { name: "과일 디저트", image: "/images/food/dessert_fruit.webp", weatherBonus: ["sunny", "cloudy", "hot"] },
  ],
  EARTH: [
    { name: "라떼", image: "/images/food/dessert_latte.webp", weatherBonus: ["cold", "cloudy", "rainy"] },
    { name: "케이크·빵", image: "/images/food/dessert_bakery.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "전통 디저트", image: "/images/food/dessert_traditional.webp", weatherBonus: ["cloudy", "cold", "sunny"] },
  ],
  METAL: [
    { name: "치즈 디저트", image: "/images/food/dessert_cheese.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "아이스크림", image: "/images/food/dessert_icecream.webp", weatherBonus: ["hot", "sunny"] },
    { name: "요거트", image: "/images/food/dessert_yogurt.webp", weatherBonus: ["hot", "sunny"] },
  ],
  WATER: [
    { name: "커피", image: "/images/food/dessert_coffee.webp", weatherBonus: ["sunny", "cloudy", "rainy", "hot", "cold"] },
    { name: "빙수", image: "/images/food/bingsu.webp", weatherBonus: ["hot", "sunny"], months: [5, 6, 7, 8, 9] },
    { name: "스무디·주스", image: "/images/food/dessert_smoothie.webp", weatherBonus: ["hot", "sunny"], months: [5, 6, 7, 8, 9] },
  ],
};

export const ALL_FOODS: FoodItem[] = Object.values(FOOD_DATA).flat();
export const FOOD_IMAGE_BY_NAME: Record<string, string> = Object.fromEntries([...ALL_FOODS, ...Object.values(REGIONAL_FOOD_DATA).flat(), ...Object.values(DESSERT_DATA).flat()].map((f) => [f.name, f.image]));
