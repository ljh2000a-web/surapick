import { analyze, SajuInputError, type BirthInput } from "@/lib/saju/engine";
import { cleanAvoid, isAvoided } from "@/lib/saju/avoid";
import { buildComment, OHANG_DATA } from "@/lib/saju/comments";
import { pickDessert, recommend } from "@/lib/saju/recommend";
import { activeFactors } from "@/lib/saju/scoring";
import { regionAt, specialtiesIn, specialtyOf } from "@/lib/saju/regional";
import { searchPlaces } from "@/lib/places/search";
import type { WeatherType } from "@/lib/saju/foods";

const WEATHER_TYPES: WeatherType[] = ["sunny", "cloudy", "rainy", "hot", "cold"];

function toInt(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  return Number.isFinite(n) ? Math.trunc(n) : NaN;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "요청을 읽을 수 없나이다." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 10) : "";
  const gender = body.gender === "female" ? "female" : body.gender === "male" ? "male" : null;
  const year = toInt(body.year);
  const month = toInt(body.month);
  const day = toInt(body.day);
  const hourRaw = toInt(body.hour);
  const calendar = body.calendar === "lunar" ? "lunar" : "solar";
  const leapMonth = body.leapMonth === true;

  if (!name || !gender || year === null || month === null || day === null) {
    return Response.json({ success: false, error: "필수 정보가 누락되었나이다." }, { status: 400 });
  }
  if ([year, month, day, hourRaw].some((v) => Number.isNaN(v))) {
    return Response.json({ success: false, error: "생년월일은 숫자로 입력하시오." }, { status: 400 });
  }

  const weatherIn = (body.weather ?? {}) as { type?: string; temp?: number; desc?: string };
  const weatherType: WeatherType = WEATHER_TYPES.includes(weatherIn.type as WeatherType) ? (weatherIn.type as WeatherType) : "sunny";
  const weather = {
    type: weatherType,
    temp: typeof weatherIn.temp === "number" && Number.isFinite(weatherIn.temp) ? Math.round(weatherIn.temp) : 20,
    desc: typeof weatherIn.desc === "string" ? weatherIn.desc.slice(0, 20) : "맑은 날씨",
  };

  // 최근 추천받은 메뉴 (반복 방지). 기기에 저장된 값을 클라이언트가 보낸다 — 회원 저장은 2단계.
  const recentFoods = Array.isArray(body.recent)
    ? (body.recent as unknown[]).filter((v): v is string => typeof v === "string").slice(0, 20)
    : [];

  // 좋아요(1)/싫어요(-1) → 취향 점수. 좋아요는 살짝(+0.5), 싫어요는 거의 안 나오게(-1)
  const preferences: Record<string, number> = {};
  if (body.prefs && typeof body.prefs === "object") {
    for (const [k, v] of Object.entries(body.prefs as Record<string, unknown>).slice(0, 300)) {
      if (k.length <= 20 && (v === 1 || v === -1)) preferences[k] = v === 1 ? 0.5 : -1;
    }
  }

  // 못 먹는 음식 (알레르기·식성) — 후보에서 아예 뺀다
  const avoidIn = cleanAvoid(body.avoid);
  const avoid = (n: string) => isAvoided(n, avoidIn);

  // 시간대 요소는 사용자 기기의 현재 시각으로 본다 (서버는 UTC). 값이 없거나 이상하면 한국 시각
  const nowHour = Number.isInteger(body.nowHour) && (body.nowHour as number) >= 0 && (body.nowHour as number) <= 23
    ? (body.nowHour as number)
    : Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23" }).format(new Date()));

  // 위치(선택) → 행정구역 → 지역 명물. 좌표가 이상하거나 모르면 지역 요소만 빠진다
  const locIn = (body.loc ?? null) as { lat?: unknown; lon?: unknown } | null;
  const lat = Number(locIn?.lat), lon = Number(locIn?.lon);
  const hasLoc = !!locIn && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const region = hasLoc ? await regionAt(lat, lon) : null;
  const localFoods = specialtiesIn(region).flatMap((s) => s.foods);

  const input: BirthInput = { calendar, year, month, day, hour: hourRaw, leapMonth };

  try {
    const a = analyze(input);
    const now = new Date();
    const kstMonth = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", month: "numeric" }).format(now)); // 서버는 UTC
    const ranked = recommend(
      {
        lacking: a.lacking,
        weather: weatherType,
        hour: nowHour,
        month: kstMonth,
        recentFoods,
        preferences,
        localFoods,
        avoid,
      },
      a.seed,
      12,
    );
    const candidates = hasLoc ? await nearbyOnly(ranked, lat, lon) : ranked.slice(0, 3);
    const selectedFood = candidates[0];
    if (!selectedFood) return Response.json({ success: false, error: "못 드시는 음식을 빼고 나니 고를 수라가 없사옵니다. 마이에서 조금 줄여 주시오." }, { status: 422 });
    const ohangInfo = OHANG_DATA[a.lacking];
    // 후보마다 한마디 — 2·3번째 음식을 골라도 그 음식·지역에 맞는 말이 나오게
    const comments = candidates.map((cand, k) =>
      buildComment(
        { name, lacking: a.lacking, todayPillar: a.today.dayPillar.hangul, foodName: cand.name, weather: weatherType, hour: nowHour, region: specialtyOf(region, cand.name) },
        a.seed + k,
      ),
    );
    const memeComment = comments[0];

    return Response.json({
      success: true,
      data: {
        name,
        gender: gender === "male" ? "남" : "여",
        saju: {
          yearPillar: a.pillars.year.hangul,
          monthPillar: a.pillars.month.hangul,
          dayPillar: a.pillars.day.hangul,
          hourPillar: a.pillars.hour?.hangul ?? null,
          hanja: {
            year: a.pillars.year.hanja,
            month: a.pillars.month.hanja,
            day: a.pillars.day.hanja,
            hour: a.pillars.hour?.hanja ?? null,
          },
          solarDate: a.solarDate,
          lunarDate: a.lunarDate,
          dayMaster: { hangul: a.dayMaster.hangul, hanja: a.dayMaster.gan, ohang: a.dayMaster.ohang, ohangName: OHANG_DATA[a.dayMaster.ohang].name },
        },
        ohang: {
          scores: a.scores,
          todayScores: a.todayScores,
          dominant: a.dominant,
          dominantName: OHANG_DATA[a.dominant].name,
          lacking: a.lacking,
          lackingName: ohangInfo.name,
        },
        today: { solar: a.today.solar, dayPillar: a.today.dayPillar.hangul, jieQi: a.today.jieQi },
        // 아래 세 필드는 프로토타입 UI 호환용 (추천에 쓴 오행 = 부족 오행)
        dominantOhang: a.lacking,
        ohangName: ohangInfo.name,
        ohangEmoji: ohangInfo.emoji,
        selectedFood: { name: selectedFood.name, image: selectedFood.image },
        candidates,
        dessert: pickDessert({ lacking: a.lacking, weather: weatherType, hour: nowHour, month: kstMonth, recentFoods, preferences, avoid }, a.seed),
        // 이번 추천에 실제로 쓰인 요소와 비중 (요소를 늘리면 여기 자동 반영)
        factors: activeFactors(),
        weather,
        memeComment,
        comments,
      },
    });
  } catch (e) {
    if (e instanceof SajuInputError) {
      return Response.json({ success: false, error: e.message }, { status: 400 });
    }
    console.error("Saju API Error:", e);
    return Response.json({ success: false, error: "서버 오류가 발생했나이다." }, { status: 500 });
  }
}

// 위치를 알면 반경 2km 안에 파는 곳이 하나도 없는 음식은 뺀다. 추천 순서대로 3개씩 확인해 3개를 채운다.
// 카카오 키가 없거나 검색이 실패한 음식은 "있다"로 본다(추천이 비면 안 되므로). 다 없으면 원래 상위 3개.
async function nearbyOnly<T extends { name: string }>(ranked: T[], lat: number, lon: number): Promise<T[]> {
  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) return ranked.slice(0, 3);
  const out: T[] = [];
  for (let i = 0; i < ranked.length && out.length < 3; i += 3) {
    const batch = ranked.slice(i, i + 3);
    const ok = await Promise.all(batch.map((c) => searchPlaces(key, c.name, lat, lon).then((p) => p.length > 0, () => true)));
    batch.forEach((c, k) => ok[k] && out.length < 3 && out.push(c));
  }
  return out.length ? out : ranked.slice(0, 3);
}
