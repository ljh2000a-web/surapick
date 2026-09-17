type WeatherType = "sunny" | "cloudy" | "rainy" | "hot" | "cold";

interface FoodItem {
  name: string;
  image: string;
  weatherBonus: WeatherType[];
}

const FOOD_DATA: Record<string, FoodItem[]> = {
  WOOD: [
    { name: "비빔밥", image: "/images/food/bibimbap.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "샐러드", image: "/images/food/salad.png", weatherBonus: ["hot", "sunny"] },
    { name: "청국장", image: "/images/food/cheonggukjang.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "보쌈", image: "/images/food/bossam.png", weatherBonus: ["cold", "cloudy", "rainy"] },
    { name: "콩나물국밥", image: "/images/food/kongnamulgukbap.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "나물밥", image: "/images/food/namulbap.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "쌈밥", image: "/images/food/ssambap.png", weatherBonus: ["hot", "sunny"] },
    { name: "잡채", image: "/images/food/japchae.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "두부조림", image: "/images/food/dubujorim.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "육개장", image: "/images/food/yukgaejang.png", weatherBonus: ["cold", "rainy"] },
    { name: "파전", image: "/images/food/pajeon.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "도토리묵", image: "/images/food/dotorimuk.png", weatherBonus: ["hot", "sunny"] },
    { name: "시금치나물", image: "/images/food/sigeumchi.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "잡곡밥", image: "/images/food/japgokbap.png", weatherBonus: ["sunny", "cloudy", "cold"] },
    { name: "콩밥", image: "/images/food/kongbap.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "미역국", image: "/images/food/miyeokguk.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "우거지국", image: "/images/food/ugeojiguk.png", weatherBonus: ["cold", "rainy"] },
    { name: "백반", image: "/images/food/baekban.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "솥밥", image: "/images/food/sotbap.png", weatherBonus: ["cold", "cloudy"] },
    { name: "찹쌀밥", image: "/images/food/chapssal.png", weatherBonus: ["cold", "cloudy"] },
    // 양식
    { name: "시저샐러드", image: "/images/food/caesarsalad.png", weatherBonus: ["hot", "sunny"] },
    { name: "크림스튜", image: "/images/food/creamstew.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "리조또", image: "/images/food/risotto.png", weatherBonus: ["cold", "cloudy"] },
    // 일식
    { name: "소바", image: "/images/food/soba.png", weatherBonus: ["hot", "sunny"] },
    { name: "오니기리", image: "/images/food/onigiri.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "정식", image: "/images/food/teishoku.png", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "딤섬", image: "/images/food/dimsum.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "샤오롱바오", image: "/images/food/xiaolongbao.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "죽", image: "/images/food/congee.png", weatherBonus: ["cold", "rainy", "cloudy"] },
  ],
  FIRE: [
    { name: "마라탕", image: "/images/food/maratang.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "불고기", image: "/images/food/bulgogi.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "김치찌개", image: "/images/food/kimchijjigae.png", weatherBonus: ["cold", "rainy"] },
    { name: "제육볶음", image: "/images/food/jeyukbokkeum.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "순두부찌개", image: "/images/food/sundubujjigae.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "떡볶이", image: "/images/food/tteokbokki.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "라면", image: "/images/food/ramyeon.png", weatherBonus: ["cold", "rainy"] },
    { name: "부대찌개", image: "/images/food/budaejjigae.png", weatherBonus: ["cold", "rainy"] },
    { name: "닭갈비", image: "/images/food/dakgalbi.png", weatherBonus: ["cold", "cloudy"] },
    { name: "닭도리탕", image: "/images/food/dakdoritang.png", weatherBonus: ["cold", "rainy"] },
    { name: "감자탕", image: "/images/food/gamjatang.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "짬뽕", image: "/images/food/jjamppong.png", weatherBonus: ["cold", "rainy"] },
    { name: "오징어볶음", image: "/images/food/ojingeobokkeum.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "낙지볶음", image: "/images/food/nakjibokkeum.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "곱창", image: "/images/food/gopchang.png", weatherBonus: ["cold", "rainy"] },
    { name: "아귀찜", image: "/images/food/agujjim.png", weatherBonus: ["cold", "rainy"] },
    { name: "해장국", image: "/images/food/haejangguk.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "김치전", image: "/images/food/kimchijeon.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "빈대떡", image: "/images/food/bindaetteok.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "양념게장", image: "/images/food/yangnyeomgejang.png", weatherBonus: ["hot", "sunny"] },
    // 양식
    { name: "스테이크", image: "/images/food/steak.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "라자냐", image: "/images/food/lasagna.png", weatherBonus: ["cold", "cloudy"] },
    { name: "토마토파스타", image: "/images/food/pasta.png", weatherBonus: ["sunny", "cloudy"] },
    // 일식
    { name: "라멘", image: "/images/food/ramen.png", weatherBonus: ["cold", "rainy"] },
    { name: "카레라이스", image: "/images/food/curry.png", weatherBonus: ["sunny", "cloudy", "rainy"] },
    { name: "오코노미야키", image: "/images/food/okonomiyaki.png", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "마파두부", image: "/images/food/mapo.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "깐풍기", image: "/images/food/kkanpunggi.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "훠궈", image: "/images/food/hotpot.png", weatherBonus: ["cold", "rainy"] },
  ],
  EARTH: [
    { name: "된장찌개", image: "/images/food/doenjangjjigae.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "소고기덮밥", image: "/images/food/beefbowl.png", weatherBonus: ["hot", "sunny"] },
    { name: "김치볶음밥", image: "/images/food/kimchibokkeumbap.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "설렁탕", image: "/images/food/seolleongtang.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "수제비", image: "/images/food/sujebi.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "김밥", image: "/images/food/gimbap.png", weatherBonus: ["sunny", "cloudy", "hot"] },
    { name: "떡국", image: "/images/food/tteokguk.png", weatherBonus: ["cold", "cloudy"] },
    { name: "만두국", image: "/images/food/manduguk.png", weatherBonus: ["cold", "rainy"] },
    { name: "삼계탕", image: "/images/food/samgyetang.png", weatherBonus: ["hot", "sunny"] },
    { name: "짜장면", image: "/images/food/jjajangmyeon.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "탕수육", image: "/images/food/tangsuyuk.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "돼지국밥", image: "/images/food/dwaejigukbap.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "순대국밥", image: "/images/food/sundaegukbap.png", weatherBonus: ["cold", "rainy"] },
    { name: "갈비찜", image: "/images/food/galbijjim.png", weatherBonus: ["cold", "cloudy"] },
    { name: "전복죽", image: "/images/food/jeonbokjuk.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "호박죽", image: "/images/food/hobakjuk.png", weatherBonus: ["cold", "cloudy"] },
    { name: "팥죽", image: "/images/food/patjuk.png", weatherBonus: ["cold", "cloudy"] },
    { name: "누룽지", image: "/images/food/nurungji.png", weatherBonus: ["cold", "cloudy"] },
    { name: "추어탕", image: "/images/food/chuotang.png", weatherBonus: ["cold", "rainy"] },
    { name: "오리탕", image: "/images/food/oritang.png", weatherBonus: ["hot", "sunny"] },
    // 양식
    { name: "햄버거", image: "/images/food/hamburger.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "필라프", image: "/images/food/pilaf.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "오므라이스", image: "/images/food/omurice.png", weatherBonus: ["sunny", "cloudy"] },
    // 일식
    { name: "규동", image: "/images/food/gyudon.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "카츠동", image: "/images/food/katsudon.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "오야코동", image: "/images/food/oyakodon.png", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "볶음밥", image: "/images/food/chahan.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "양저우볶음밥", image: "/images/food/yangzhou.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "만두", image: "/images/food/jiaozi.png", weatherBonus: ["cold", "rainy", "cloudy"] },
  ],
  METAL: [
    { name: "돈까스", image: "/images/food/donkatsu.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "삼겹살", image: "/images/food/samgyeopsal.png", weatherBonus: ["cold", "rainy"] },
    { name: "생선구이", image: "/images/food/grilledfish.png", weatherBonus: ["hot", "sunny"] },
    { name: "치킨", image: "/images/food/chicken.png", weatherBonus: ["sunny", "cloudy", "rainy"] },
    { name: "갈비", image: "/images/food/galbi.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "양념치킨", image: "/images/food/yangnyeomchicken.png", weatherBonus: ["sunny", "cloudy", "rainy"] },
    { name: "후라이드치킨", image: "/images/food/friedchicken.png", weatherBonus: ["sunny", "cloudy", "rainy"] },
    { name: "닭강정", image: "/images/food/dakgangjeong.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "족발", image: "/images/food/jokbal.png", weatherBonus: ["cold", "cloudy", "rainy"] },
    { name: "순대", image: "/images/food/sundae.png", weatherBonus: ["cold", "cloudy"] },
    { name: "찜닭", image: "/images/food/jjimdak.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "떡갈비", image: "/images/food/tteokgalbi.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "생선조림", image: "/images/food/saengseon.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "볶음김밥", image: "/images/food/boeumgimbap.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "닭꼬치", image: "/images/food/dakkochi.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "막창", image: "/images/food/makchang.png", weatherBonus: ["cold", "rainy"] },
    { name: "황태구이", image: "/images/food/hwangtae.png", weatherBonus: ["cold", "cloudy"] },
    { name: "튀김", image: "/images/food/twikim.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "모듬전", image: "/images/food/modeumjeon.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "장어구이", image: "/images/food/jangeo.png", weatherBonus: ["hot", "sunny"] },
    // 양식
    { name: "피자", image: "/images/food/pizza.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "피쉬앤칩스", image: "/images/food/fishchips.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "그릴치킨", image: "/images/food/grilledchicken.png", weatherBonus: ["sunny", "cloudy", "hot"] },
    // 일식
    { name: "텐푸라", image: "/images/food/tempura.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "야키토리", image: "/images/food/yakitori.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "타코야키", image: "/images/food/takoyaki.png", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "꿔바로우", image: "/images/food/ganpung.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "북경오리", image: "/images/food/peking.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "차슈", image: "/images/food/charsiu.png", weatherBonus: ["sunny", "cloudy"] },
  ],
  WATER: [
    { name: "냉면", image: "/images/food/naengmyeon.png", weatherBonus: ["hot", "sunny"] },
    { name: "칼국수", image: "/images/food/kalguksu.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "해물탕", image: "/images/food/haemultang.png", weatherBonus: ["cold", "rainy"] },
    { name: "초밥", image: "/images/food/sushi.png", weatherBonus: ["hot", "sunny", "cloudy"] },
    { name: "회덮밥", image: "/images/food/hoedeopbap.png", weatherBonus: ["hot", "sunny"] },
    { name: "막국수", image: "/images/food/makguksu.png", weatherBonus: ["hot", "sunny"] },
    { name: "빙수", image: "/images/food/bingsu.png", weatherBonus: ["hot", "sunny"] },
    { name: "콩국수", image: "/images/food/kongguksu.png", weatherBonus: ["hot", "sunny"] },
    { name: "밀면", image: "/images/food/milmyeon.png", weatherBonus: ["hot", "sunny"] },
    { name: "비빔냉면", image: "/images/food/bibimnaengmyeon.png", weatherBonus: ["hot", "sunny"] },
    { name: "계란찜", image: "/images/food/gyeranjjim.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "해물파전", image: "/images/food/haemulpajeon.png", weatherBonus: ["rainy", "cloudy"] },
    { name: "꽃게탕", image: "/images/food/kkotgetang.png", weatherBonus: ["cold", "rainy"] },
    { name: "조개탕", image: "/images/food/jogaetang.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "골뱅이무침", image: "/images/food/golbaengi.png", weatherBonus: ["hot", "sunny"] },
    { name: "꼬막", image: "/images/food/kkomak.png", weatherBonus: ["cold", "cloudy"] },
    { name: "산낙지", image: "/images/food/sannakji.png", weatherBonus: ["hot", "sunny"] },
    { name: "간장게장", image: "/images/food/rawcrab.png", weatherBonus: ["hot", "sunny"] },
    { name: "어묵탕", image: "/images/food/eomuk.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "굴보쌈", image: "/images/food/bossamseat.png", weatherBonus: ["cold", "cloudy"] },
    // 양식
    { name: "크림파스타", image: "/images/food/creamspag.png", weatherBonus: ["cold", "cloudy"] },
    { name: "클럽샌드위치", image: "/images/food/clubsandwich.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "연어포케", image: "/images/food/salmonbowl.png", weatherBonus: ["hot", "sunny"] },
    // 일식
    { name: "사시미", image: "/images/food/sashimi.png", weatherBonus: ["hot", "sunny"] },
    { name: "우동", image: "/images/food/udon.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "야키소바", image: "/images/food/yakisoba.png", weatherBonus: ["sunny", "cloudy"] },
    // 중식
    { name: "완탕면", image: "/images/food/wonton.png", weatherBonus: ["cold", "rainy", "cloudy"] },
    { name: "궁보계정", image: "/images/food/kungpao.png", weatherBonus: ["sunny", "cloudy"] },
    { name: "유산슬", image: "/images/food/yusanseul.png", weatherBonus: ["sunny", "cloudy"] },
  ],
};

const OHANG_DATA: Record<string, { name: string; element: string; emoji: string }> = {
  WOOD: { name: "목(木)", element: "나무", emoji: "🌳" },
  FIRE: { name: "화(火)", element: "불", emoji: "🔥" },
  EARTH: { name: "토(土)", element: "흙", emoji: "🌍" },
  METAL: { name: "금(金)", element: "쇠", emoji: "⚔️" },
  WATER: { name: "수(水)", element: "물", emoji: "💧" },
};

const OHANG_TRAITS: Record<string, { nature: string; needs: string; foodReason: string }> = {
  WOOD: {
    nature: "성장과 발전, 창의력과 진취적 기상을 상징하는 기운",
    needs: "신선하고 생명력 있는 음식으로 목의 기운을 북돋아야",
    foodReason: "푸른 채소와 신선한 재료가 목의 성장 에너지를 증폭시켜 오늘 하루 더 활기차게 보낼 수 있습니다",
  },
  FIRE: {
    nature: "열정과 활력, 따뜻함과 적극성을 상징하는 기운",
    needs: "화의 기운이 강할 때는 진정시키고, 부족할 때는 북돋아야",
    foodReason: "매콤하거나 따뜻한 음식으로 화의 에너지를 조절하여 균형 잡힌 하루를 보낼 수 있습니다",
  },
  EARTH: {
    nature: "안정과 조화, 중심을 잡아주고 포용하는 기운",
    needs: "든든하고 포만감 있는 음식으로 토의 안정감을 더해야",
    foodReason: "곡물과 뿌리채소 등 대지의 기운이 담긴 음식으로 마음의 중심을 잡을 수 있습니다",
  },
  METAL: {
    nature: "결단력과 정의, 날카롭고 명확한 판단력을 상징하는 기운",
    needs: "담백하고 깔끔한 음식으로 금의 맑은 기운을 살려야",
    foodReason: "깔끔하고 정갈한 음식이 금의 날카로운 판단력을 더욱 빛나게 해줍니다",
  },
  WATER: {
    nature: "지혜와 유연함, 깊고 차분한 통찰력을 상징하는 기운",
    needs: "수분이 풍부하고 시원한 음식으로 수의 흐름을 원활하게",
    foodReason: "국물 요리나 해산물이 수의 지혜로운 에너지를 깨워 통찰력 있는 하루를 보낼 수 있습니다",
  },
};

const CHEONGAN = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
const CHEONGAN_OHANG = ["WOOD", "WOOD", "FIRE", "FIRE", "EARTH", "EARTH", "METAL", "METAL", "WATER", "WATER"];
const JIJI = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
const JIJI_OHANG = ["WATER", "EARTH", "WOOD", "WOOD", "EARTH", "FIRE", "FIRE", "EARTH", "METAL", "METAL", "EARTH", "WATER"];

// 시간에 따른 지지 계산
const HOUR_JIJI = [
  { start: 23, end: 1, jiji: "자" },
  { start: 1, end: 3, jiji: "축" },
  { start: 3, end: 5, jiji: "인" },
  { start: 5, end: 7, jiji: "묘" },
  { start: 7, end: 9, jiji: "진" },
  { start: 9, end: 11, jiji: "사" },
  { start: 11, end: 13, jiji: "오" },
  { start: 13, end: 15, jiji: "미" },
  { start: 15, end: 17, jiji: "신" },
  { start: 17, end: 19, jiji: "유" },
  { start: 19, end: 21, jiji: "술" },
  { start: 21, end: 23, jiji: "해" },
];

function getHourJiji(hour: number): string {
  if (hour >= 23 || hour < 1) return "자";
  if (hour >= 1 && hour < 3) return "축";
  if (hour >= 3 && hour < 5) return "인";
  if (hour >= 5 && hour < 7) return "묘";
  if (hour >= 7 && hour < 9) return "진";
  if (hour >= 9 && hour < 11) return "사";
  if (hour >= 11 && hour < 13) return "오";
  if (hour >= 13 && hour < 15) return "미";
  if (hour >= 15 && hour < 17) return "신";
  if (hour >= 17 && hour < 19) return "유";
  if (hour >= 19 && hour < 21) return "술";
  return "해";
}

function calculateSaju(year: number, month: number, day: number, hour: number | null) {
  const baseDate = new Date(1900, 0, 31);
  const targetDate = new Date(year, month - 1, day);
  const diffDays = Math.floor((targetDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
  
  const yearGanIndex = (year - 4) % 10;
  const yearJiIndex = (year - 4) % 12;
  const dayGanIndex = Math.abs(diffDays) % 10;
  const dayJiIndex = Math.abs(diffDays) % 12;

  // 월주 계산 (간단화)
  const monthGanIndex = (yearGanIndex * 2 + month) % 10;
  const monthJiIndex = (month + 1) % 12;

  // 시주 계산
  let hourGanIndex = null;
  let hourJiIndex = null;
  let hourJiji = null;
  if (hour !== null) {
    hourJiji = getHourJiji(hour);
    hourJiIndex = JIJI.indexOf(hourJiji);
    hourGanIndex = (dayGanIndex * 2 + Math.floor(hour / 2)) % 10;
  }

  const ohangScores: Record<string, number> = { WOOD: 0, FIRE: 0, EARTH: 0, METAL: 0, WATER: 0 };
  ohangScores[CHEONGAN_OHANG[yearGanIndex]] += 2;
  ohangScores[JIJI_OHANG[yearJiIndex]] += 2;
  ohangScores[CHEONGAN_OHANG[dayGanIndex]] += 3;
  ohangScores[JIJI_OHANG[dayJiIndex]] += 2;
  ohangScores[CHEONGAN_OHANG[monthGanIndex]] += 1;
  ohangScores[JIJI_OHANG[monthJiIndex]] += 1;
  
  if (hourGanIndex !== null && hourJiIndex !== null) {
    ohangScores[CHEONGAN_OHANG[hourGanIndex]] += 1;
    ohangScores[JIJI_OHANG[hourJiIndex]] += 1;
  }

  let dominantOhang = "WOOD";
  let secondOhang = "FIRE";
  let maxScore = 0;
  let secondScore = 0;
  
  // 정렬하여 1등과 2등 오행 찾기
  const sortedOhang = Object.entries(ohangScores).sort((a, b) => b[1] - a[1]);
  dominantOhang = sortedOhang[0][0];
  maxScore = sortedOhang[0][1];
  secondOhang = sortedOhang[1][0];
  secondScore = sortedOhang[1][1];

  return {
    dominantOhang,
    secondOhang,
    yearPillar: `${CHEONGAN[yearGanIndex]}${JIJI[yearJiIndex]}`,
    monthPillar: `${CHEONGAN[monthGanIndex]}${JIJI[monthJiIndex]}`,
    dayPillar: `${CHEONGAN[dayGanIndex]}${JIJI[dayJiIndex]}`,
    hourPillar: hourGanIndex !== null && hourJiji ? `${CHEONGAN[hourGanIndex]}${hourJiji}` : null,
  };
}

function selectFood(ohangKey: string, weather: WeatherType): FoodItem {
  const foods = FOOD_DATA[ohangKey] || FOOD_DATA.WOOD;
  const scored = foods.map((f) => ({ f, s: f.weatherBonus.includes(weather) ? 10 : 1 }));
  const total = scored.reduce((sum, i) => sum + i.s, 0);
  let r = Math.random() * total;
  for (const i of scored) {
    r -= i.s;
    if (r <= 0) return i.f;
  }
  return foods[0];
}

function generateFunnyComment(
  name: string,
  ohang: string,
  ohangKorean: string,
  foodName: string,
  weatherKorean: string,
  dayGan: string,
  trait: { nature: string; needs: string; foodReason: string }
): string {
  const templates: Record<string, string[]> = {
    WOOD: [
      `${name}님의 사주를 살펴보니, 오늘은 목(木)의 기운이 ㄹㅇ 뿜뿜하옵니다! 일간 ${dayGan}과 오늘의 천기가 만나 새싹이 돋아나듯 생명력이 넘치는 날이로소이다. 목은 ${trait.nature}이온데, 이런 날에는 ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨에 ${foodName}만한 것이 없사옵니다! '중꺾마' 아시옵니까? 중요한 건 꺾이지 않는 나무처럼, 오늘 하루도 쭉쭉 뻗어나가시옵소서. 이 조합은 완전 럭키비키잖아요~ 점메추 고민 끝이옵니다! 맛있게 드시옵소서!`,
      `어머나, ${name}님! 사주를 보니 목의 기운이 하늘을 찌르옵니다! 일간 ${dayGan}이 푸른 기운으로 가득하여 창의력이 폭발하는 날이옵니다. 목은 ${trait.nature}인데, ${trait.needs} 하는 것이 이치에 맞사옵니다. ${trait.foodReason}. ${weatherKorean} 날씨까지 더해져 ${foodName}을 안 드시면 '이게 맞아?' 소리가 절로 나올 것이옵니다. 갓생 살려면 이것이 찐이옵니다! 완전 JMT 각이옵니다. 맛있게 드시옵소서!`,
    ],
    FIRE: [
      `${name}님, 사주를 보니 화(火)의 기운이 활활 타오르옵니다! 일간 ${dayGan}의 흐름이 불꽃처럼 강렬하여 열정이 넘치는 날이옵니다. 화는 ${trait.nature}이온데, 이런 날에는 ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨에 ${foodName}이라니, 실화냐고요? 네, 실화이옵니다! 완벽한 조합이라 감탄이 절로 나오옵니다. 뜨거운 열정으로 오늘 하루도 불태우시옵소서! 이건 JMT 각이옵니다. 맛있게 드시옵소서!`,
      `호오, ${name}님! 화의 기운이 펑펑 터지옵니다! 일간 ${dayGan}과 오늘의 기운이 만나 더욱 강렬해졌사옵니다. 화는 ${trait.nature}인데, ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨라 ${foodName} 앞에서 무릎 꿇지 않을 수 없사옵니다. 중꺾마 정신으로 화끈하게 드시옵소서! 이건 레전드 각이옵니다, ㄹㅇ로! 맛있게 드시옵소서!`,
    ],
    EARTH: [
      `${name}님, 오늘 사주를 보니 토(土)의 기운이 대지처럼 든든하옵니다! 일간 ${dayGan}이 흙의 기운을 품어 마음의 중심이 필요한 날이옵니다. 토는 ${trait.nature}이온데, 이런 날에는 ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨에 ${foodName}보다 좋은 것이 있겠사옵니까? '갓생'을 원하신다면 바로 이것이옵니다! 어머니 손맛 그리워지는 날, 이건 찐이옵니다. 완전 럭키비키잖아~ 맛있게 드시옵소서!`,
      `${name}님의 사주에 토의 기운이 산처럼 우뚝하옵니다! 일간 ${dayGan}과 어우러져 안정이 필요한 날이옵니다. 토는 ${trait.nature}인데, ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨까지 고려하면 ${foodName}이 정답이옵니다. 든든함이 필요한 오늘, 실패 없는 선택이옵니다! 이거 ㄹㅇ JMT예요. 맛있게 드시옵소서!`,
    ],
    METAL: [
      `${name}님, 오늘 사주에서 금(金)의 기운이 번쩍이옵니다! 일간 ${dayGan}이 금빛으로 빛나 결단의 날이옵니다. 금은 ${trait.nature}이온데, 이런 날에는 ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨에 ${foodName}의 황금빛 자태라니, 감탄이 절로 나오옵니다! 바삭한 인생을 원하시면 이것이 찐이옵니다! 이건 레전드 각이에요~ 맛있게 드시옵소서!`,
      `오호, ${name}님! 금의 기운이 칼날처럼 날카롭사옵니다! 일간 ${dayGan}의 영향으로 명확한 판단이 필요한 날이옵니다. 금은 ${trait.nature}인데, ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨라 ${foodName}만한 것이 없사옵니다. 깔끔하게 정리되는 하루가 되시옵소서! 중꺾마 정신으로 힘.내 하시옵소서! 맛있게 드시옵소서!`,
    ],
    WATER: [
      `${name}님, 사주를 보니 수(水)의 기운이 깊은 바다처럼 출렁이옵니다! 일간 ${dayGan}이 물의 흐름을 타 지혜가 필요한 날이옵니다. 수는 ${trait.nature}이온데, 이런 날에는 ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨에 ${foodName}이라니, 물 만난 물고기이옵니다! 시원하게 흐르는 하루 되시옵소서! 이건 완전 럭키비키잖아~ 점메추 확정이옵니다! 맛있게 드시옵소서!`,
      `${name}님, 오늘 수의 기운이 강물처럼 유유히 흐르옵니다! 일간 ${dayGan}과 어우러져 통찰의 날이옵니다. 수는 ${trait.nature}인데, ${trait.needs} 하옵니다. ${trait.foodReason}. ${weatherKorean} 날씨까지 더해 ${foodName}이 찰떡이옵니다. 'ㄹㅇ 이건 JMT다' 하실 것이옵니다! 점메추 고민 끝이에요~ 맛있게 드시옵소서!`,
    ],
  };

  const ohangTemplates = templates[ohang] || templates.EARTH;
  return ohangTemplates[Math.floor(Math.random() * ohangTemplates.length)];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, gender, year, month, day, hour, weather } = body;

    if (!name || !year || !month || !day) {
      return Response.json({ 
        success: false, 
        error: "필수 정보가 누락되었나이다." 
      }, { status: 400 });
    }

    const saju = calculateSaju(year, month, day, hour);
    const weatherType = weather?.type || "sunny";
    
    // 30% 확률로 두 번째 오행의 음식 추천
    const useSecondOhang = Math.random() < 0.3;
    const selectedOhang = useSecondOhang ? saju.secondOhang : saju.dominantOhang;
    
    const selectedFood = selectFood(selectedOhang, weatherType);
    const ohangInfo = OHANG_DATA[selectedOhang];
    const trait = OHANG_TRAITS[selectedOhang];
    
    // 일간 추출 (dayPillar의 첫 글자)
    const dayGan = saju.dayPillar.charAt(0);
    
    // 날씨 한글 변환
    const weatherKorean: Record<string, string> = {
      sunny: "맑은", cloudy: "흐린", rainy: "비 오는", hot: "더운", cold: "추운"
    };
    const weatherDesc = weatherKorean[weatherType] || "맑은";
    
    // 재미있는 멘트 생성
    const memeComment = generateFunnyComment(
      name,
      selectedOhang,
      ohangInfo.name,
      selectedFood.name,
      weatherDesc,
      dayGan,
      trait
    );

    return Response.json({
      success: true,
      data: {
        name,
        gender: gender === "male" ? "남" : "여",
        saju: {
          yearPillar: saju.yearPillar,
          monthPillar: saju.monthPillar,
          dayPillar: saju.dayPillar,
          hourPillar: saju.hourPillar,
        },
        dominantOhang: selectedOhang,
        ohangName: ohangInfo.name,
        ohangEmoji: ohangInfo.emoji,
        selectedFood: {
          name: selectedFood.name,
          image: selectedFood.image,
        },
        weather: weather || { type: "sunny", temp: 20, desc: "맑은 날씨" },
        memeComment,
      },
    });
  } catch (error) {
    console.error("Saju API Error:", error);
    return Response.json({ 
      success: false, 
      error: "서버 오류가 발생했나이다." 
    }, { status: 500 });
  }
}
