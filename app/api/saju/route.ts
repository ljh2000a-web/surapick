import { analyze, SajuInputError, type BirthInput } from "@/lib/saju/engine";
import { buildComment, OHANG_DATA } from "@/lib/saju/comments";
import { recommend } from "@/lib/saju/recommend";
import { activeFactors } from "@/lib/saju/scoring";
import type { WeatherType } from "@/lib/saju/foods";

const WEATHER_KO: Record<WeatherType, string> = { sunny: "맑은", cloudy: "흐린", rainy: "비 오는", hot: "더운", cold: "추운" };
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

  // 시간대 요소는 사용자 기기의 현재 시각으로 본다 (서버는 UTC). 값이 없거나 이상하면 한국 시각
  const nowHour = Number.isInteger(body.nowHour) && (body.nowHour as number) >= 0 && (body.nowHour as number) <= 23
    ? (body.nowHour as number)
    : Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23" }).format(new Date()));

  const input: BirthInput = { calendar, year, month, day, hour: hourRaw, leapMonth };

  try {
    const a = analyze(input);
    const now = new Date();
    const candidates = recommend(
      {
        lacking: a.lacking,
        weather: weatherType,
        hour: nowHour,
        month: now.getMonth() + 1,
        recentFoods,
      },
      a.seed,
      3,
    );
    const selectedFood = candidates[0];
    const ohangInfo = OHANG_DATA[a.lacking];
    const memeComment = buildComment(
      {
        name,
        lacking: a.lacking,
        dayMasterHangul: a.dayMaster.hangul,
        dayMasterHanja: a.dayMaster.gan,
        todayPillar: a.today.dayPillar.hangul,
        foodName: selectedFood.name,
        weatherKorean: WEATHER_KO[weatherType],
      },
      a.seed,
    );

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
        // 이번 추천에 실제로 쓰인 요소와 비중 (요소를 늘리면 여기 자동 반영)
        factors: activeFactors(),
        weather,
        memeComment,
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
