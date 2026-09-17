// 사주·오행 엔진 — 만세력(절기·입춘·야자시) 계산은 lunar-javascript(6tail)에 위임하고,
// 이 파일은 ① 입력 검증/음력 변환 ② 오행 점수 ③ 오늘 일진 반영 ④ 결정적 시드 만 담당한다.
import { Lunar, Solar } from "lunar-javascript";

export type Ohang = "WOOD" | "FIRE" | "EARTH" | "METAL" | "WATER";
export const OHANG_KEYS: Ohang[] = ["WOOD", "FIRE", "EARTH", "METAL", "WATER"];

const GAN_OHANG: Record<string, Ohang> = {
  甲: "WOOD", 乙: "WOOD", 丙: "FIRE", 丁: "FIRE", 戊: "EARTH", 己: "EARTH",
  庚: "METAL", 辛: "METAL", 壬: "WATER", 癸: "WATER",
};
const ZHI_OHANG: Record<string, Ohang> = {
  寅: "WOOD", 卯: "WOOD", 巳: "FIRE", 午: "FIRE", 辰: "EARTH", 丑: "EARTH",
  戌: "EARTH", 未: "EARTH", 申: "METAL", 酉: "METAL", 亥: "WATER", 子: "WATER",
};
const GAN_KO: Record<string, string> = {
  甲: "갑", 乙: "을", 丙: "병", 丁: "정", 戊: "무", 己: "기", 庚: "경", 辛: "신", 壬: "임", 癸: "계",
};
const ZHI_KO: Record<string, string> = {
  子: "자", 丑: "축", 寅: "인", 卯: "묘", 辰: "진", 巳: "사", 午: "오", 未: "미", 申: "신", 酉: "유", 戌: "술", 亥: "해",
};
// 상생: 木→火→土→金→水→木
const GENERATES: Record<Ohang, Ohang> = { WOOD: "FIRE", FIRE: "EARTH", EARTH: "METAL", METAL: "WATER", WATER: "WOOD" };

export interface BirthInput {
  calendar: "solar" | "lunar";
  year: number;
  month: number;
  day: number;
  hour: number | null; // 0~23, null = 모름
  leapMonth?: boolean; // 음력 윤달
}

export interface Pillar {
  hanja: string; // 丙子
  hangul: string; // 병자
  gan: string;
  zhi: string;
}

export interface SajuAnalysis {
  solarDate: string; // 계산에 쓴 양력 YYYY-MM-DD
  lunarDate: string; // 음력 YYYY-MM-DD (윤달이면 "윤" 접두)
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };
  dayMaster: { gan: string; hangul: string; ohang: Ohang }; // 일간
  scores: Record<Ohang, number>; // 사주 8자 기준 오행 분포 (소수 1자리)
  todayScores: Record<Ohang, number>; // 오늘 일진 반영 분포
  dominant: Ohang; // 가장 강한 기운
  lacking: Ohang; // 오늘 돋울 기운 (가장 약한)
  today: { solar: string; dayPillar: Pillar; jieQi: string }; // 오늘 일진·절기
  seed: number; // 같은 사람·같은 날 = 같은 결과
}

export class SajuInputError extends Error {}

function isValidSolar(y: number, m: number, d: number) {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

// 절기(節) 한글 — lunar-javascript 는 간체를 쓴다. 번체도 같이 매핑.
const JIEQI_KO: Record<string, string> = {
  小寒: "소한", 立春: "입춘", 惊蛰: "경칩", 驚蟄: "경칩", 清明: "청명", 立夏: "입하", 芒种: "망종", 芒種: "망종",
  小暑: "소서", 立秋: "입추", 白露: "백로", 寒露: "한로", 立冬: "입동", 大雪: "대설",
  冬至: "동지", 大寒: "대한", 雨水: "우수", 春分: "춘분", 谷雨: "곡우", 穀雨: "곡우", 小满: "소만", 小滿: "소만",
  夏至: "하지", 大暑: "대서", 处暑: "처서", 處暑: "처서", 秋分: "추분", 霜降: "상강", 小雪: "소설",
};
export function jieQiKo(name: string): string {
  return JIEQI_KO[name] ?? name;
}

function pillar(gz: string): Pillar {
  const gan = gz.charAt(0);
  const zhi = gz.charAt(1);
  return { hanja: gz, hangul: `${GAN_KO[gan] ?? "?"}${ZHI_KO[zhi] ?? "?"}`, gan, zhi };
}

function emptyScores(): Record<Ohang, number> {
  return { WOOD: 0, FIRE: 0, EARTH: 0, METAL: 0, WATER: 0 };
}

// 문자열 → 32bit 해시 (결정적 시드용)
export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 — 시드 기반 난수
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 입력을 양력 Solar 로 정규화 (음력이면 변환). 실패 시 SajuInputError. */
export function toSolar(input: BirthInput): Solar {
  const { year, month, day } = input;
  const nowYear = new Date().getFullYear();
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new SajuInputError("생년월일은 숫자로 입력하시오.");
  }
  if (year < 1900 || year > nowYear) throw new SajuInputError("올바른 연도를 입력하시오.");
  if (month < 1 || month > 12) throw new SajuInputError("올바른 월을 입력하시오.");
  if (day < 1 || day > 31) throw new SajuInputError("올바른 일을 입력하시오.");
  if (input.hour !== null && (!Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23)) {
    throw new SajuInputError("태어난 시는 0~23 사이로 입력하시오.");
  }

  if (input.calendar === "lunar") {
    try {
      const lunar = Lunar.fromYmd(year, input.leapMonth ? -month : month, day);
      // 존재하지 않는 음력 날짜(예: 29일까지인 달의 30일)는 라이브러리가 넘어가므로 역변환으로 검증
      if (lunar.getDay() !== day || Math.abs(lunar.getMonth()) !== month) {
        throw new SajuInputError("음력에 존재하지 않는 날짜이옵니다.");
      }
      return lunar.getSolar();
    } catch (e) {
      if (e instanceof SajuInputError) throw e;
      throw new SajuInputError(input.leapMonth ? "그 해에는 해당 윤달이 없사옵니다." : "음력 날짜를 확인하시오.");
    }
  }
  if (!isValidSolar(year, month, day)) throw new SajuInputError("달력에 없는 날짜이옵니다.");
  return Solar.fromYmd(year, month, day);
}

/**
 * 오행 점수. 천간 1.0 / 지지 본기 1.0 / 지지 중기·여기 0.3 / 일간 자기 자신 +0.5.
 * 시주 모름이면 6글자로 계산 (시주 가중치는 그냥 빠진다).
 */
function scoreFromEightChar(ec: {
  gans: string[]; zhis: string[]; hides: string[][]; dayGan: string;
}): Record<Ohang, number> {
  const s = emptyScores();
  for (const g of ec.gans) s[GAN_OHANG[g]] += 1;
  for (const z of ec.zhis) s[ZHI_OHANG[z]] += 1;
  for (const h of ec.hides) h.slice(1).forEach((g) => (s[GAN_OHANG[g]] += 0.3));
  s[GAN_OHANG[ec.dayGan]] += 0.5;
  for (const k of OHANG_KEYS) s[k] = Math.round(s[k] * 10) / 10;
  return s;
}

function pickLacking(scores: Record<Ohang, number>, dayMaster: Ohang): Ohang {
  const min = Math.min(...OHANG_KEYS.map((k) => scores[k]));
  const ties = OHANG_KEYS.filter((k) => scores[k] === min);
  if (ties.length === 1) return ties[0];
  // 동점이면 일간을 낳는 기운(인성) 우선, 그 다음 일간이 낳는 기운(식상)
  const producer = OHANG_KEYS.find((k) => GENERATES[k] === dayMaster)!;
  if (ties.includes(producer)) return producer;
  if (ties.includes(GENERATES[dayMaster])) return GENERATES[dayMaster];
  return ties[0];
}

function pickDominant(scores: Record<Ohang, number>): Ohang {
  return OHANG_KEYS.reduce((best, k) => (scores[k] > scores[best] ? k : best), OHANG_KEYS[0]);
}

export function analyze(input: BirthInput, now: Date = new Date()): SajuAnalysis {
  const solar = toSolar(input);
  const hour = input.hour;
  const lunar = hour === null
    ? Solar.fromYmdHms(solar.getYear(), solar.getMonth(), solar.getDay(), 12, 0, 0).getLunar()
    : Solar.fromYmdHms(solar.getYear(), solar.getMonth(), solar.getDay(), hour, 0, 0).getLunar();
  const ec = lunar.getEightChar(); // sect 기본 2 = 야자시(23시 출생은 일주 유지, 시간만 다음 날 기준)

  const yearP = pillar(ec.getYear());
  const monthP = pillar(ec.getMonth());
  const dayP = pillar(ec.getDay());
  const hourP = hour === null ? null : pillar(ec.getTime());

  const gans = [yearP.gan, monthP.gan, dayP.gan, ...(hourP ? [hourP.gan] : [])];
  const zhis = [yearP.zhi, monthP.zhi, dayP.zhi, ...(hourP ? [hourP.zhi] : [])];
  const hides = [ec.getYearHideGan(), ec.getMonthHideGan(), ec.getDayHideGan(), ...(hourP ? [ec.getTimeHideGan()] : [])];
  const scores = scoreFromEightChar({ gans, zhis, hides, dayGan: dayP.gan });
  const dayMasterOhang = GAN_OHANG[dayP.gan];

  // 오늘 일진(천간·지지)을 0.7 씩 더해 "오늘 하늘의 기운" 반영 → 날마다 결과가 달라지되 결정적
  const todaySolar = Solar.fromDate(now);
  const todayLunar = todaySolar.getLunar();
  const todayDay = pillar(todayLunar.getDayInGanZhi());
  const todayScores = { ...scores };
  todayScores[GAN_OHANG[todayDay.gan]] = Math.round((todayScores[GAN_OHANG[todayDay.gan]] + 0.7) * 10) / 10;
  todayScores[ZHI_OHANG[todayDay.zhi]] = Math.round((todayScores[ZHI_OHANG[todayDay.zhi]] + 0.7) * 10) / 10;

  const lunarMonth = lunar.getMonth();
  const lunarDate = `${lunarMonth < 0 ? "윤" : ""}${lunar.getYear()}-${String(Math.abs(lunarMonth)).padStart(2, "0")}-${String(lunar.getDay()).padStart(2, "0")}`;
  const seed = hashSeed(`${solar.toYmd()}|${hour ?? "x"}|${todaySolar.toYmd()}`);

  return {
    solarDate: solar.toYmd(),
    lunarDate,
    pillars: { year: yearP, month: monthP, day: dayP, hour: hourP },
    dayMaster: { gan: dayP.gan, hangul: GAN_KO[dayP.gan], ohang: dayMasterOhang },
    scores,
    todayScores,
    dominant: pickDominant(scores),
    lacking: pickLacking(todayScores, dayMasterOhang),
    today: { solar: todaySolar.toYmd(), dayPillar: todayDay, jieQi: jieQiKo(todayLunar.getPrevJie().getName()) },
    seed,
  };
}
