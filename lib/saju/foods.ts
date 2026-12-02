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
}

export const FOOD_DATA: Record<Ohang, FoodItem[]> = {
  WOOD: [
    { name: "비빔밥", image: "/images/food/bibimbap.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "샐러드", image: "/images/food/salad.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "청국장", image: "/images/food/cheonggukjang.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "보쌈", image: "/images/food/bossam.webp", weatherBonus: ["cold", "cloudy", "rainy"], meal: "dinner" },
    { name: "콩나물국밥", image: "/images/food/kongnamulgukbap.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "나물밥", image: "/images/food/namulbap.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "쌈밥", image: "/images/food/ssambap.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "잡채", image: "/images/food/japchae.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "두부조림", image: "/images/food/dubujorim.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "육개장", image: "/images/food/yukgaejang.webp", weatherBonus: ["cold", "rainy"] },
    { name: "파전", image: "/images/food/pajeon.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "도토리묵", image: "/images/food/dotorimuk.webp", weatherBonus: ["hot", "sunny"] },
    { name: "시금치나물", image: "/images/food/sigeumchi.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "잡곡밥", image: "/images/food/japgokbap.webp", weatherBonus: ["sunny", "cloudy", "cold"] },
    { name: "미역국", image: "/images/food/miyeokguk.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "우거지국", image: "/images/food/ugeojiguk.webp", weatherBonus: ["cold", "rainy"] },
    { name: "백반", image: "/images/food/baekban.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "솥밥", image: "/images/food/sotbap.webp", weatherBonus: ["cold", "cloudy"] },
    // 양식
    { name: "시저샐러드", image: "/images/food/caesarsalad.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "리조또", image: "/images/food/risotto.webp", weatherBonus: ["cold", "cloudy"] },
    // 일식
    { name: "소바", image: "/images/food/soba.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "오니기리", image: "/images/food/onigiri.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    // 중식
    { name: "딤섬", image: "/images/food/dimsum.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "죽", image: "/images/food/congee.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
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
    { name: "낙지볶음", image: "/images/food/nakjibokkeum.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "곱창", image: "/images/food/gopchang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "아귀찜", image: "/images/food/agujjim.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "해장국", image: "/images/food/haejangguk.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "김치전", image: "/images/food/kimchijeon.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "빈대떡", image: "/images/food/bindaetteok.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "양념게장", image: "/images/food/yangnyeomgejang.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    // 양식
    { name: "스테이크", image: "/images/food/steak.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "토마토파스타", image: "/images/food/pasta.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    // 일식
    { name: "라멘", image: "/images/food/ramen.webp", weatherBonus: ["cold", "rainy"], meal: "lunch" },
    { name: "카레라이스", image: "/images/food/curry.webp", weatherBonus: ["sunny", "cloudy", "rainy"], meal: "lunch" },
    { name: "오코노미야키", image: "/images/food/okonomiyaki.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    // 중식
    { name: "마파두부", image: "/images/food/mapo.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "깐풍기", image: "/images/food/kkanpunggi.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "훠궈", image: "/images/food/hotpot.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
  ],
  EARTH: [
    { name: "된장찌개", image: "/images/food/doenjangjjigae.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "소고기덮밥", image: "/images/food/beefbowl.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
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
    { name: "전복죽", image: "/images/food/jeonbokjuk.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "호박죽", image: "/images/food/hobakjuk.webp", weatherBonus: ["cold", "cloudy"], meal: "lunch" },
    { name: "팥죽", image: "/images/food/patjuk.webp", weatherBonus: ["cold", "cloudy"], meal: "lunch" },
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
    { name: "볶음김밥", image: "/images/food/boeumgimbap.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    { name: "닭꼬치", image: "/images/food/dakkochi.webp", weatherBonus: ["sunny", "cloudy"] },
    { name: "막창", image: "/images/food/makchang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "황태구이", image: "/images/food/hwangtae.webp", weatherBonus: ["cold", "cloudy"] },
    { name: "튀김", image: "/images/food/twikim.webp", weatherBonus: ["rainy", "cloudy"] },
    { name: "모듬전", image: "/images/food/modeumjeon.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "장어구이", image: "/images/food/jangeo.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    // 양식
    { name: "피자", image: "/images/food/pizza.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "그릴치킨", image: "/images/food/grilledchicken.webp", weatherBonus: ["sunny", "cloudy", "hot"] },
    // 일식
    { name: "야키토리", image: "/images/food/yakitori.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
    { name: "타코야키", image: "/images/food/takoyaki.webp", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "꿔바로우", image: "/images/food/ganpung.webp", weatherBonus: ["sunny", "cloudy"], meal: "dinner" },
  ],
  WATER: [
    { name: "냉면", image: "/images/food/naengmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "칼국수", image: "/images/food/kalguksu.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "해물탕", image: "/images/food/haemultang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "초밥", image: "/images/food/sushi.webp", weatherBonus: ["hot", "sunny", "cloudy"] },
    { name: "회덮밥", image: "/images/food/hoedeopbap.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "막국수", image: "/images/food/makguksu.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "빙수", image: "/images/food/bingsu.webp", weatherBonus: ["hot", "sunny"] },
    { name: "콩국수", image: "/images/food/kongguksu.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "밀면", image: "/images/food/milmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "비빔냉면", image: "/images/food/bibimnaengmyeon.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    { name: "계란찜", image: "/images/food/gyeranjjim.webp", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "해물파전", image: "/images/food/haemulpajeon.webp", weatherBonus: ["rainy", "cloudy"], meal: "dinner" },
    { name: "꽃게탕", image: "/images/food/kkotgetang.webp", weatherBonus: ["cold", "rainy"], meal: "dinner" },
    { name: "조개탕", image: "/images/food/jogaetang.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "dinner" },
    { name: "골뱅이무침", image: "/images/food/golbaengi.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    { name: "꼬막", image: "/images/food/kkomak.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner" },
    { name: "간장게장", image: "/images/food/rawcrab.webp", weatherBonus: ["hot", "sunny"] },
    { name: "어묵탕", image: "/images/food/eomuk.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "dinner" },
    { name: "굴보쌈", image: "/images/food/bossamseat.webp", weatherBonus: ["cold", "cloudy"], meal: "dinner" },
    // 양식
    { name: "크림파스타", image: "/images/food/creamspag.webp", weatherBonus: ["cold", "cloudy"], meal: "lunch" },
    { name: "연어포케", image: "/images/food/salmonbowl.webp", weatherBonus: ["hot", "sunny"], meal: "lunch" },
    // 일식
    { name: "사시미", image: "/images/food/sashimi.webp", weatherBonus: ["hot", "sunny"], meal: "dinner" },
    { name: "우동", image: "/images/food/udon.webp", weatherBonus: ["cold", "rainy", "cloudy"], meal: "lunch" },
    { name: "야키소바", image: "/images/food/yakisoba.webp", weatherBonus: ["sunny", "cloudy"], meal: "lunch" },
    // 중식
  ],
};

export const ALL_FOODS: FoodItem[] = Object.values(FOOD_DATA).flat();
export const FOOD_IMAGE_BY_NAME: Record<string, string> = Object.fromEntries(ALL_FOODS.map((f) => [f.name, f.image]));
