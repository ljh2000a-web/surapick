"use client";

import React, { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import html2canvas from "html2canvas";
import NearbyPlaces from "@/components/NearbyPlaces";

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "dev";

// 최근 추천받은 메뉴 — 같은 메뉴가 며칠째 반복되지 않도록 서버에 함께 보낸다.
// 지금은 이 기기에만 남는다(회원별 서버 저장·개인화는 2단계).
const RECENT_KEY = "surapick.recent";
const RECENT_MAX = 20;
function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((v) => typeof v === "string").slice(0, RECENT_MAX) : [];
  } catch { return []; }
}
function pushRecent(names: string[]) {
  try {
    const merged = [...names, ...readRecent().filter((n) => !names.includes(n))].slice(0, RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(merged));
  } catch { /* 저장소 차단 시 무시 */ }
}

// 날씨 타입
type WeatherType = "sunny" | "cloudy" | "rainy" | "hot" | "cold";

// 오행 스타일 데이터 (전통 색감)
const OHANG_STYLES: Record<string, { color: string; bgLight: string; borderColor: string }> = {
  WOOD: { color: "from-emerald-700 to-emerald-800", bgLight: "bg-emerald-50", borderColor: "border-emerald-700" },
  FIRE: { color: "from-red-700 to-red-800", bgLight: "bg-red-50", borderColor: "border-red-700" },
  EARTH: { color: "from-amber-700 to-yellow-800", bgLight: "bg-amber-50", borderColor: "border-amber-700" },
  METAL: { color: "from-slate-500 to-slate-600", bgLight: "bg-slate-50", borderColor: "border-slate-500" },
  WATER: { color: "from-blue-700 to-indigo-800", bgLight: "bg-blue-50", borderColor: "border-blue-700" },
};

// 날씨 가져오기 (Mock - 실제로는 Weather API 사용)
function getWeather(): { type: WeatherType; temp: number; desc: string } {
  const now = new Date();
  const month = now.getMonth() + 1;
  const hour = now.getHours();

  if (month >= 6 && month <= 8) {
    if (hour >= 11 && hour <= 15) {
      return { type: "hot", temp: 32, desc: "무더운 날씨" };
    }
    return { type: "sunny", temp: 28, desc: "맑은 날씨" };
  } else if (month >= 12 || month <= 2) {
    return { type: "cold", temp: 2, desc: "추운 날씨" };
  } else if (month >= 3 && month <= 5) {
    const rand = Math.random();
    if (rand > 0.7) return { type: "rainy", temp: 15, desc: "비 오는 날씨" };
    return { type: "cloudy", temp: 18, desc: "흐린 날씨" };
  } else {
    const rand = Math.random();
    if (rand > 0.6) return { type: "rainy", temp: 12, desc: "비 오는 날씨" };
    if (rand > 0.3) return { type: "cloudy", temp: 15, desc: "흐린 날씨" };
    return { type: "sunny", temp: 20, desc: "맑은 날씨" };
  }
}

function HomeScreen({ onStart, voiceOn, onToggleVoice }: { onStart: () => void; voiceOn: boolean; onToggleVoice: () => void }) {
  return (
    <div className="relative text-center space-y-6 animate-in fade-in duration-500">
      {/* 궁녀 캐릭터 */}
      <div className="relative w-52 h-52 mx-auto">
        <Image
          src="/images/gungnyeo-main.webp"
          alt="궁녀 캐릭터"
          fill
          className="object-contain drop-shadow-md"
          priority
        />
      </div>

      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-foreground tracking-tight">
          수라 <span className="text-primary">PICK</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xs mx-auto leading-relaxed">
          사주팔자로 점지하는
          <br />
          오늘의 수라상
        </p>
      </div>

      {/* 전통 문양 장식 */}
      <div className="flex justify-center gap-4 py-2">
        <span className="text-2xl opacity-70">☯</span>
        <span className="text-2xl opacity-70">卍</span>
        <span className="text-2xl opacity-70">☯</span>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-muted-foreground italic">
          {'"'}소인이 나리의 메뉴를 점지해 드리리다{'"'}
        </p>

        <Button
          size="lg"
          onClick={onStart}
          className="px-10 py-6 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-primary"
        >
          수라 점지받기
        </Button>
        <div>
          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={voiceOn}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground border border-border rounded-full px-3 py-1 hover:bg-muted transition-colors"
          >
            <span>{voiceOn ? "🔊" : "🔇"}</span>
            <span>나인 목소리 {voiceOn ? "켬" : "끔"}</span>
          </button>
        </div>
      </div>

      {/* 출처 표기 */}
      <div className="mt-6">
        <Image
          src="/images/image.webp"
          alt="국가유산관리학과"
          width={120}
          height={30}
          className="opacity-50 sepia-[.3] brightness-[0.95] contrast-[0.9] mix-blend-multiply mx-auto"
        />
      </div>
    </div>
  );
}

interface UserData {
  name: string;
  gender: "male" | "female";
  calendar: "solar" | "lunar";
  leapMonth: boolean;
  year: number;
  month: number;
  day: number;
  hour: number | null;
}

function InputScreen({
  onSubmit,
  onBack,
}: {
  onSubmit: (data: UserData) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const [unknownHour, setUnknownHour] = useState(false);
  const [calendar, setCalendar] = useState<"solar" | "lunar">("solar");
  const [leapMonth, setLeapMonth] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("성함을 입력하시오.");
      return;
    }

    if (!gender) {
      setError("성별을 선택하시오.");
      return;
    }

    const y = parseInt(year);
    const m = parseInt(month);
    const d = parseInt(day);
    const h = unknownHour ? null : parseInt(hour);

    if (!y || !m || !d) {
      setError("생년월일을 모두 입력하시오.");
      return;
    }

    if (y < 1900 || y > new Date().getFullYear()) {
      setError("올바른 연도를 입력하시오.");
      return;
    }

    if (m < 1 || m > 12) {
      setError("올바른 월을 입력하시오.");
      return;
    }

    if (d < 1 || d > 31) {
      setError("올바른 일을 입력하시오.");
      return;
    }

    if (!unknownHour && (h === null || isNaN(h) || h < 0 || h > 23)) {
      setError("올바른 시간을 입력하시거나 '모름'을 선택하시오.");
      return;
    }

    setError("");
    onSubmit({ name: name.trim(), gender, calendar, leapMonth: calendar === "lunar" && leapMonth, year: y, month: m, day: d, hour: h });
  };

  return (
    <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border-2 border-primary/30 shadow-xl bg-card">
        <CardContent className="p-6">
          {/* 궁녀 캐릭터와 말풍선 */}
          <div className="flex items-center gap-3 mb-6">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
              <Image
                src="/images/gungnyeo-main.webp"
                alt="궁녀"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex-1 min-w-0 bg-secondary rounded-2xl rounded-tl-none p-3 sm:p-4">
              <p className="text-xs sm:text-sm text-secondary-foreground leading-relaxed text-left">
                나리의 정보를 <strong>입력하시오.</strong>
                <br />
                <span className="break-keep">사주를 보아 오늘의 수라를 점지해 드리리다.</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 이름 입력 */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                성함
              </label>
              <Input
                type="text"
                placeholder="성함을 입력하시오"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-center text-base h-11 border-border"
                maxLength={10}
              />
            </div>

            {/* 성별 선택 */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                성별
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`h-11 rounded-lg border-2 font-medium transition-all ${
                    gender === "male"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-muted"
                  }`}
                >
                  남
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`h-11 rounded-lg border-2 font-medium transition-all ${
                    gender === "female"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-muted"
                  }`}
                >
                  여
                </button>
              </div>
            </div>

            {/* 양력/음력 */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                생년월일 기준
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["solar", "lunar"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setCalendar(c); if (c === "solar") setLeapMonth(false); }}
                    className={`h-11 rounded-lg border-2 font-medium transition-all ${
                      calendar === c
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    {c === "solar" ? "양력" : "음력"}
                  </button>
                ))}
              </div>
              {calendar === "lunar" && (
                <label className="flex items-center gap-2 mt-2 text-sm text-muted-foreground select-none">
                  <input type="checkbox" checked={leapMonth} onChange={(e) => setLeapMonth(e.target.checked)} className="accent-primary w-4 h-4" />
                  윤달에 태어났나이다
                </label>
              )}
            </div>

            {/* 생년월일 입력 */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  출생년도 ({calendar === "solar" ? "양력" : "음력"})
                </label>
                <Input
                  type="number"
                  placeholder="예: 1990"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="text-center text-base h-11 border-border"
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    월
                  </label>
                  <Input
                    type="number"
                    placeholder="1-12"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="text-center text-base h-11 border-border"
                    min="1"
                    max="12"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    일
                  </label>
                  <Input
                    type="number"
                    placeholder="1-31"
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="text-center text-base h-11 border-border"
                    min="1"
                    max="31"
                  />
                </div>
              </div>
            </div>

            {/* 태어난 시간 입력 */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                태어난 시(時)
              </label>
              <div className="space-y-2">
                <Input
                  type="number"
                  placeholder="0-23 (24시간 형식)"
                  value={hour}
                  onChange={(e) => setHour(e.target.value)}
                  className={`text-center text-base h-11 border-border ${unknownHour ? "opacity-50" : ""}`}
                  min="0"
                  max="23"
                  disabled={unknownHour}
                />
                <button
                  type="button"
                  onClick={() => {
                    setUnknownHour(!unknownHour);
                    if (!unknownHour) setHour("");
                  }}
                  className={`w-full h-9 rounded-lg border-2 text-sm font-medium transition-all ${
                    unknownHour
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {unknownHour ? "시(時)를 모르겠나이다" : "태어난 시 모름"}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                시를 알면 더 정확한 사주 풀이가 가능하나이다
              </p>
            </div>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="flex-1 h-11"
              >
                뒤로
              </Button>
              <Button type="submit" className="flex-1 h-11">
                사주 보기
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingScreen({ name, stage }: { name: string; stage: number }) {
  const stageMessages = [
    // Stage 0: 사주 분석 중
    [
      `${name} 나리의 사주팔자를 펼쳐보는 중...`,
      "년주, 월주, 일주, 시주를 살피는 중이옵니다...",
      "천간과 지지의 조화를 읽는 중이옵니다...",
    ],
    // Stage 1: 오행 분석 중
    [
      "목, 화, 토, 금, 수의 기운을 헤아리는 중...",
      "오행의 상생상극을 따지는 중이옵니다...",
      "나리의 기운이 어느 쪽으로 흐르는지 살피는 중...",
    ],
    // Stage 2: AI 사주 해석 중
    [
      "천문을 살피고 궁중 비급을 읽는 중이옵니다...",
      "수라간 불 조절을 신중히 하고 있사옵니다...",
      "주방 상궁들이 식재료를 엄선하고 있사오니...",
    ],
    // Stage 3: 메뉴 선정 중
    [
      "팔도 강산의 정기를 솥에 담고 있사옵니다...",
      "수라간 상궁들이 메뉴를 고심하는 중이옵니다...",
      "오늘의 기운을 솥단지에 볶는 중이옵니다...",
    ],
  ];

  const [messageIndex, setMessageIndex] = useState(0);
  const currentMessages = stageMessages[stage] || stageMessages[0];

  React.useEffect(() => {
    setMessageIndex(0);
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % currentMessages.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [stage, currentMessages.length]);

  const stageLabels = ["사주 분석", "오행 분석", "AI 해석", "메뉴 선정"];

  return (
    <div className="text-center space-y-6 animate-in fade-in duration-300">
      {/* 궁녀 캐릭터 (생각하는 모습) */}
      <div className="relative w-36 h-36 mx-auto">
        <Image
          src="/images/gungnyeo-loading.webp"
          alt="궁녀 (생각 중)"
          fill
          className="object-contain shadow-xl animate-pulse"
          style={{ animationDuration: "2s" }}
        />
        <div className="absolute -top-2 -right-2 w-10 h-10 bg-card rounded-full border-2 border-primary flex items-center justify-center shadow-lg">
          <span className="text-lg animate-spin" style={{ animationDuration: "2s" }}>☯</span>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-foreground">잠시 기다리시오</h2>
        <div className="h-12 flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse text-balance">
            {currentMessages[messageIndex]}
          </p>
        </div>
      </div>

      {/* 진행 단계 표시 */}
      <div className="flex justify-center gap-2">
        {stageLabels.map((label, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span
              className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-sm transition-all duration-500 ${
                i < stage
                  ? "bg-primary text-primary-foreground"
                  : i === stage
                  ? "bg-primary/80 text-primary-foreground animate-pulse"
                  : "bg-secondary text-secondary-foreground opacity-50"
              }`}
            >
              {i < stage ? "✓" : i + 1}
            </span>
            <span className={`text-xs ${i <= stage ? "text-foreground" : "text-muted-foreground"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* 오행 아이콘 */}
      <div className="flex justify-center gap-3">
        {["木", "火", "土", "金", "水"].map((char, i) => (
          <span
            key={i}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-secondary-foreground font-bold opacity-60 animate-pulse"
            style={{ animationDelay: `${i * 0.15}s` }}
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}

// 날씨 아이콘 컴포넌트
function WeatherIcon({ type }: { type: WeatherType }) {
  const icons: Record<WeatherType, string> = {
    sunny: "☀",
    cloudy: "☁",
    rainy: "☔",
    hot: "☀",
    cold: "❄",
  };
  return <span>{icons[type]}</span>;
}

type OhangKey = "WOOD" | "FIRE" | "EARTH" | "METAL" | "WATER";
const OHANG_ORDER: OhangKey[] = ["WOOD", "FIRE", "EARTH", "METAL", "WATER"];
const OHANG_LABEL: Record<OhangKey, string> = { WOOD: "목", FIRE: "화", EARTH: "토", METAL: "금", WATER: "수" };
const OHANG_BAR: Record<OhangKey, string> = { WOOD: "bg-emerald-600", FIRE: "bg-red-600", EARTH: "bg-amber-600", METAL: "bg-slate-500", WATER: "bg-blue-600" };

interface SajuResult {
  name: string;
  gender: string;
  saju: {
    yearPillar: string;
    monthPillar: string;
    dayPillar: string;
    hourPillar: string | null;
    hanja: { year: string; month: string; day: string; hour: string | null };
    solarDate: string;
    lunarDate: string;
    dayMaster: { hangul: string; hanja: string; ohang: OhangKey; ohangName: string };
  };
  ohang: {
    scores: Record<OhangKey, number>;
    todayScores: Record<OhangKey, number>;
    dominant: OhangKey;
    dominantName: string;
    lacking: OhangKey;
    lackingName: string;
  };
  today: { solar: string; dayPillar: string; jieQi: string };
  dominantOhang: string;
  ohangName: string;
  ohangEmoji: string;
  selectedFood: {
    name: string;
    image: string;
  };
  candidates: { name: string; image: string; ohang: OhangKey }[];
  weather: {
    type: WeatherType;
    temp: number;
    desc: string;
  };
  memeComment: string;
}

function ResultScreen({
  result,
  onRestart,
  location,
  onRequestLocation,
}: {
  result: SajuResult;
  onRestart: () => void;
  location: { lat: number; lon: number } | null;
  onRequestLocation: () => void;
}) {
  const [pick, setPick] = useState(0);
  const [showSaju, setShowSaju] = useState(false);
  const candidates = result.candidates?.length ? result.candidates : [result.selectedFood];
  const food = candidates[pick % candidates.length];
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const resultCardRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;
  const ohangStyle = OHANG_STYLES[result.dominantOhang] || OHANG_STYLES.WOOD;

  // 공유용 URL 생성 (최소 파라미터)
  const generateShareUrl = () => {
    if (typeof window === "undefined") return "";
    const baseUrl = window.location.origin;
    const params = new URLSearchParams({
      n: result.name,
      f: food.name,
      o: result.dominantOhang,
    });
    return `${baseUrl}/result?${params.toString()}`;
  };

  const shareUrl = generateShareUrl();
  const shareText = `${result.name}님의 오늘 점심은 "${food.name}"! ${result.ohangEmoji} ${result.ohangName}의 기운을 채워줄 수라입니다.`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("링크 복사에 실패했습니다.");
    }
  };

  const handleShareInstagram = async () => {
    // Instagram은 직접 공유가 어려우므로 클립보드에 복사 후 안내
    try {
      await navigator.clipboard.writeText(shareText);
      alert("텍스트가 복사되었습니다!\n\n인스타그램 스토리에서 스크린샷과 함께 붙여넣기 해주세요.");
    } catch {
      alert("복사에 실패했습니다.");
    }
  };

  const handleSaveImage = async () => {
    if (!resultCardRef.current || isSaving) return;
    
    setIsSaving(true);
    try {
      const canvas = await html2canvas(resultCardRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
      });
      
      const link = document.createElement("a");
      link.download = `수라픽_${result.name}_${dateStr.replace(/\./g, "")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      alert("이미지 저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "수라 PICK - 오늘의 점심 추천",
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // 사용자가 취소한 경우
      }
    } else {
      setShowShareMenu(true);
    }
  };

  return (
    <div className="w-full max-w-sm animate-in fade-in zoom-in-95 duration-500">
      {/* 결과 카드 — 높이는 내용에 맞춰 늘어난다 (해설이 잘리지 않게) */}
      <div
        ref={resultCardRef}
        className={`relative overflow-hidden rounded-2xl shadow-2xl bg-gradient-to-b ${ohangStyle.color} border-4 ${ohangStyle.borderColor}`}
      >
        {/* 음식 이미지 */}
        <div className="relative w-full aspect-[4/3]">
          <img src={food.image} alt={food.name} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-transparent" />
          <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-center text-white/90 text-sm">
            <span className="font-medium">{dateStr}</span>
            <span className="flex items-center gap-1">
              <WeatherIcon type={result.weather.type} />
              {result.weather.temp}°C
            </span>
          </div>
          <div className="absolute top-10 left-0 right-0 text-center">
            <h1 className="text-white text-lg font-bold tracking-wide drop-shadow-lg">
              수라 <span className="text-amber-200">PICK</span>
            </h1>
          </div>
          <div className="absolute top-16 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 shadow-lg">
            <span className="text-xs font-medium text-foreground">
              <WeatherIcon type={result.weather.type} /> {result.weather.desc}
            </span>
          </div>
        </div>

        {/* 오행 · 메뉴 */}
        <div className="px-4 pt-4 pb-2 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1 mb-2">
            <span className="text-lg">{result.ohangEmoji}</span>
            <span className="text-white font-semibold text-sm">{result.ohangName} 채우기</span>
          </div>
          <h2 className="text-white text-3xl font-bold mb-1 drop-shadow-lg text-balance">{food.name}</h2>
          <p className="text-white/80 text-sm">{result.name} 나리께 대령이오</p>
        </div>

        {/* 궁녀 해설 — 전문 노출 */}
        <div className="px-3 pb-3 flex items-end gap-2">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0">
            <Image src="/images/gungnyeo-result.webp" alt="궁녀" fill className="object-contain" />
          </div>
          <div className="flex-1 min-w-0 bg-white/95 backdrop-blur rounded-2xl rounded-bl-none p-3 shadow-lg">
            <p className="text-foreground text-[13px] leading-relaxed font-medium text-left break-keep">
              {pick === 0 ? result.memeComment : result.memeComment.split(result.selectedFood.name).join(food.name)}
            </p>
          </div>
        </div>

        <div className="text-center pb-3">
          <p className="text-white/50 text-xs">☯ 수라 PICK ☯</p>
        </div>
      </div>

      {/* 다른 후보 */}
      {candidates.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            {result.ohangName} 기운을 채우는 수라 {pick + 1}/{candidates.length}
          </p>
          <Button variant="outline" size="sm" className="h-9 rounded-lg border-2" onClick={() => setPick((pick + 1) % candidates.length)}>
            다른 수라 보기 →
          </Button>
        </div>
      )}

      {/* 사주 풀이 */}
      <div className="mt-3 rounded-2xl border-2 border-primary/20 bg-card p-4">
        <button type="button" onClick={() => setShowSaju(!showSaju)} className="w-full flex items-center justify-between">
          <span className="font-bold text-foreground">나리의 사주 풀이</span>
          <span className="text-xs text-muted-foreground">{showSaju ? "접기 ▲" : "펼치기 ▼"}</span>
        </button>
        {showSaju && result.ohang && (
          <div className="mt-3 space-y-3 animate-in fade-in duration-200">
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {([
                ["시주", result.saju.hourPillar, result.saju.hanja.hour],
                ["일주", result.saju.dayPillar, result.saju.hanja.day],
                ["월주", result.saju.monthPillar, result.saju.hanja.month],
                ["년주", result.saju.yearPillar, result.saju.hanja.year],
              ] as [string, string | null, string | null][]).map(([label, ko, hj]) => (
                <div key={label} className="rounded-lg bg-secondary py-2">
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                  <p className="text-lg font-bold leading-tight">{hj ?? "—"}</p>
                  <p className="text-[11px] text-muted-foreground">{ko ?? "모름"}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              양력 {result.saju.solarDate} · 음력 {result.saju.lunarDate} · 일간 {result.saju.dayMaster.hangul}({result.saju.dayMaster.hanja}) {result.saju.dayMaster.ohangName}
            </p>
            <div className="space-y-1.5">
              {OHANG_ORDER.map((k) => {
                const v = result.ohang.todayScores[k] ?? 0;
                const max = Math.max(1, ...OHANG_ORDER.map((x) => result.ohang.todayScores[x] ?? 0));
                return (
                  <div key={k} className="flex items-center gap-2 text-xs">
                    <span className={`w-5 font-bold ${k === result.ohang.lacking ? "text-primary" : "text-foreground"}`}>{OHANG_LABEL[k]}</span>
                    <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full ${OHANG_BAR[k]} rounded-full`} style={{ width: `${Math.max(4, (v / max) * 100)}%` }} />
                    </div>
                    <span className="w-7 text-right text-muted-foreground tabular-nums">{v.toFixed(1)}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              타고난 기운 중 가장 강한 것은 <b className="text-foreground">{result.ohang.dominantName}</b>. 오늘 일진 {result.today.dayPillar}({result.today.jieQi} 절기)까지 더해 보니
              <b className="text-primary"> {result.ohang.lackingName}</b>의 기운이 가장 모자라, 이를 채우는 음식을 올렸사옵니다.
            </p>
          </div>
        )}
      </div>

      {/* 주변 식당 + 앱 호출 */}
      <NearbyPlaces food={food.name} location={location} onRequestLocation={onRequestLocation} />

      {/* 공유하기 버튼 */}
      <div className="mt-4 space-y-2">
        <Button
          onClick={handleNativeShare}
          className="w-full h-11 text-base rounded-lg"
        >
          공유하기
        </Button>

        {/* 공유 옵션 메뉴 */}
        {showShareMenu && (
          <div className="bg-card border rounded-lg p-3 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <button
              onClick={handleCopyLink}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
            >
              <span className="text-xl">🔗</span>
              <div>
                <p className="font-medium text-sm">링크 복사</p>
                <p className="text-xs text-muted-foreground">
                  {copied ? "복사되었습니다!" : "URL과 함께 복사"}
                </p>
              </div>
            </button>
            <button
              onClick={handleShareInstagram}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
            >
              <span className="text-xl">📸</span>
              <div>
                <p className="font-medium text-sm">인스타그램 스토리</p>
                <p className="text-xs text-muted-foreground">텍스트 복사하기</p>
              </div>
            </button>
            <button
              onClick={handleSaveImage}
              disabled={isSaving}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left disabled:opacity-50"
            >
              <span className="text-xl">💾</span>
              <div>
                <p className="font-medium text-sm">이미지로 저장</p>
                <p className="text-xs text-muted-foreground">
                  {isSaving ? "저장 중..." : "결과 카드를 이미지로 다운로드"}
                </p>
              </div>
            </button>
            <button
              onClick={() => setShowShareMenu(false)}
              className="w-full text-center text-sm text-muted-foreground py-2"
            >
              닫기
            </button>
          </div>
        )}
      </div>

      {/* 다시하기 버튼 */}
      <Button
        onClick={onRestart}
        variant="outline"
        className="w-full h-11 text-base mt-3 rounded-lg border-2"
      >
        다시 점지받기
      </Button>
    </div>
  );
}

function ErrorScreen({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="text-center space-y-6 animate-in fade-in duration-300">
      <div className="relative w-32 h-32 mx-auto">
        <Image
          src="/images/gungnyo.jpg"
          alt="궁녀"
          fill
          className="object-cover rounded-full border-4 border-primary opacity-70"
        />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-foreground">아이고, 문제가 생겼나이다</h2>
        <p className="text-muted-foreground text-sm">{message}</p>
      </div>
      <Button onClick={onRetry} className="px-8">
        다시 시도하기
      </Button>
    </div>
  );
}

export default function SuraPick() {
  const [step, setStep] = useState<"home" | "input" | "loading" | "result" | "error">("home");
  const [result, setResult] = useState<SajuResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [userName, setUserName] = useState("");
  const [loadingStage, setLoadingStage] = useState(0);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<"pending" | "granted" | "denied">("pending");
  // 기본 끔 — 팀이 직접 녹음한 나인 목소리가 들어오면 켬으로 바꾼다 (VOICE_DEFAULT_ON)
  const VOICE_DEFAULT_ON = false;
  const [voiceOn, setVoiceOn] = useState(VOICE_DEFAULT_ON);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("surapick.voice");
      if (saved === "on") setVoiceOn(true);
      else if (saved === "off") setVoiceOn(false);
    } catch { /* 저장소 차단 시 기본값 */ }
  }, []);
  const toggleVoice = () => {
    setVoiceOn((v) => { try { localStorage.setItem("surapick.voice", v ? "off" : "on"); } catch { /* 무시 */ } return !v; });
  };
  // 인트로 음성 — 버튼 클릭(사용자 제스처) 안에서만 재생해 자동재생 차단을 피한다
  const playIntro = () => {
    if (!voiceOn) return;
    try { const a = new Audio("/audio/intro.mp3"); a.volume = 0.9; void a.play().catch(() => {}); } catch { /* 무시 */ }
  };

  // GPS 위치 기반 실제 날씨 가져오기
  const fetchRealWeather = async (lat: number, lon: number): Promise<{ type: WeatherType; temp: number; desc: string }> => {
    try {
      // OpenWeatherMap API (무료) 사용 - API 키 없이 기본 날씨 추정
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`
      );
      const data = await response.json();
      
      const temp = Math.round(data.current.temperature_2m);
      const weatherCode = data.current.weather_code;
      
      // WMO 날씨 코드를 우리 타입으로 변환
      let type: WeatherType = "sunny";
      let desc = "맑은 날씨";
      
      if (weatherCode >= 0 && weatherCode <= 1) {
        if (temp >= 30) {
          type = "hot";
          desc = "무더운 날씨";
        } else {
          type = "sunny";
          desc = "맑은 날씨";
        }
      } else if (weatherCode >= 2 && weatherCode <= 3) {
        type = "cloudy";
        desc = "흐린 날씨";
      } else if (weatherCode >= 45 && weatherCode <= 48) {
        type = "cloudy";
        desc = "안개 낀 날씨";
      } else if (weatherCode >= 51 && weatherCode <= 67) {
        type = "rainy";
        desc = "비 오는 날씨";
      } else if (weatherCode >= 71 && weatherCode <= 86) {
        type = "cold";
        desc = "눈 오는 날씨";
      } else if (weatherCode >= 95) {
        type = "rainy";
        desc = "비바람 치는 날씨";
      }
      
      if (temp <= 5) {
        type = "cold";
        desc = "추운 날씨";
      }
      
      return { type, temp, desc };
    } catch {
      // API 실패시 기본 날씨 반환
      return getWeather();
    }
  };

  const analyzeSaju = async (data: UserData) => {
    setUserName(data.name);
    setStep("loading");
    setLoadingStage(0);

    try {
      // Stage 0: 사주 분석 시작
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setLoadingStage(1);

      // Stage 1: 오행 분석
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setLoadingStage(2);

      // 날씨 가져오기 (GPS 또는 기본)
      let currentWeather;
      if (userLocation) {
        currentWeather = await fetchRealWeather(userLocation.lat, userLocation.lon);
      } else {
        currentWeather = getWeather();
      }

      // Stage 2: AI 해석 (API 호출)
      const response = await fetch("/api/saju", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          weather: currentWeather,
          recent: readRecent(),
        }),
      });

      setLoadingStage(3);

      // Stage 3: 메뉴 선정 (결과 처리)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const json = await response.json();

      if (json.success) {
        pushRecent((json.data.candidates ?? []).map((c: { name: string }) => c.name));
        setResult(json.data);
        setStep("result");
      } else {
        setErrorMessage(json.error || "알 수 없는 오류가 발생했나이다.");
        setStep("error");
      }
    } catch {
      setErrorMessage("서버와 연결할 수 없나이다. 다시 시도하시오.");
      setStep("error");
    }
  };

  // 위치 권한 요청 (홈 진입 시 1회 + 결과 화면에서 재요청 가능)
  const requestLocation = (onDone?: () => void) => {
    if (!("geolocation" in navigator)) { setLocationPermission("denied"); onDone?.(); return; }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
        setLocationPermission("granted");
        onDone?.();
      },
      () => { setLocationPermission("denied"); onDone?.(); },
      { timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleStart = () => {
    playIntro();
    if (locationPermission === "pending") requestLocation(() => setStep("input"));
    else setStep("input");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-[url('/images/pattern.webp')] bg-repeat bg-[length:100px]">
      <div className="w-full max-w-md">
        {step === "home" && <HomeScreen onStart={handleStart} voiceOn={voiceOn} onToggleVoice={toggleVoice} />}
        {step === "input" && (
          <>
            {locationPermission === "granted" && (
              <div className="mb-4 p-2 bg-primary/10 rounded-lg text-center text-sm text-primary">
                위치 정보 사용 중 - 실제 날씨가 반영됩니다
              </div>
            )}
            {locationPermission === "denied" && (
              <div className="mb-4 p-2 bg-muted rounded-lg text-center text-sm text-muted-foreground">
                위치 정보 없음 - 기본 날씨로 진행됩니다
              </div>
            )}
            <InputScreen onSubmit={analyzeSaju} onBack={() => setStep("home")} />
          </>
        )}
        {step === "loading" && <LoadingScreen name={userName || "나리"} stage={loadingStage} />}
        {step === "result" && result && (
          <ResultScreen result={result} onRestart={() => setStep("home")} location={userLocation} onRequestLocation={() => requestLocation()} />
        )}
        {step === "error" && (
          <ErrorScreen message={errorMessage} onRetry={() => setStep("input")} />
        )}
        <p className="text-center text-[10px] text-muted-foreground/50 mt-6">수라 PICK v{APP_VERSION}</p>
      </div>
    </main>
  );
}
