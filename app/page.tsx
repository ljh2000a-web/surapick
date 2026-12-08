"use client";

import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import html2canvas from "html2canvas";
import NearbyPlaces, { NearbyTop3 } from "@/components/NearbyPlaces";
import AdBanner from "@/components/AdBanner";
import { House, ChevronLeft, ChevronRight, Soup, CalendarDays, ScrollText, Star, Clock, UtensilsCrossed, MessageSquareText, ThumbsUp, ThumbsDown } from "lucide-react";
import CafeteriaScreen from "@/components/Cafeteria";
import FeedbackScreen from "@/components/Feedback";
import { jeolgiOn, jeolgiStartThisYear, type Jeolgi } from "@/lib/season";
import { TabBar, DexScreen, FavScreen, HistoryScreen, MyScreen, type Tab } from "@/components/HubScreens";
import { addHistory, clearHistory, clearProfile, loadAvoid, loadFavs, loadHistory, loadPrefs, loadProfile, pushRecent, readRecent, saveProfile, togglePref, type FavItem, type HistoryItem, type Pref, type Profile } from "@/lib/storage";
import { OHANG_HEX, OHANG_HANJA, OHANG_LABEL, OHANG_ORDER, type OhangKey } from "@/lib/ohang-ui";
import { FortunePick, FortuneView } from "@/components/Fortune";
import { computeFortunes, type FortuneKey } from "@/lib/saju/fortune";
import { OHANG_TRAITS } from "@/lib/saju/comments";

type Mode = "menu" | "saju" | "profile";

// 로딩 화면 최소 노출 시간 (광고 배너 노출용)
const LOADING_MS = 6000;

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "dev";

// 날씨 타입
type WeatherType = "sunny" | "cloudy" | "rainy" | "hot" | "cold";

// 오날 얼굴 아바타
function NainFace({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    // 원형 테두리·배경은 이미지에 들어 있다
    <div className={`flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/nain-face.webp" alt="오날" className="w-full h-full" />
    </div>
  );
}

// 상단 바 — 어느 화면에서든 처음으로 돌아가고, 지금 몇 단계인지 보인다
function TopBar({ title, step, onHome }: { title: string; step?: string; onHome: () => void }) {
  return (
    <header className="sticky top-0 z-20 w-full bg-background border-b border-border">
      <div className="max-w-md mx-auto h-14 px-4 grid grid-cols-[1fr_auto_1fr] items-center">
        <button type="button" onClick={onHome} className="justify-self-start inline-flex items-center gap-1.5 text-sm font-bold text-foreground py-2 pr-2">
          <House className="size-[18px]" aria-hidden />
          처음으로
        </button>
        <p className="font-serif font-bold text-foreground">{title}</p>
        {step ? <span className="justify-self-end text-[13px] font-bold text-accent bg-accent/10 rounded-full px-2.5 py-1">{step}</span> : <span />}
      </div>
    </header>
  );
}

// 하단 고정 이전/다음 바
function FooterNav({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed left-0 right-0 bottom-0 z-30 bg-card border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto flex gap-2 px-4 py-3">{children}</div>
    </div>
  );
}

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

// 오날을 누른 횟수(2초 안)에 따라 기분이 바뀐다: 1~2번 신남 → 3번 부끄럼 → 4번 당황 → 5번 어지럼(빙글)
type OnalMood = "happy" | "shy" | "fluster" | "dizzy";
const ONAL_MOOD: Record<OnalMood, { fx: string; lines: string[] }> = {
  happy: { fx: "♪", lines: ["부르셨사옵니까, 나리?", "소인 오날, 대령이오!", "배고프시옵니까? 바로 골라 드리리다!", "꼬르륵… 아, 소인 배에서 난 소리이옵니다.", "오늘도 맛난 수라 드시옵소서~", "수라간은 오늘도 눈코 뜰 새 없사옵니다!"] },
  shy: { fx: "♥", lines: ["히히, 간지럽사옵니다!", "부, 부끄럽사옵니다…", "나리, 그리 보시면 얼굴 빨개지옵니다!"] },
  fluster: { fx: "💦", lines: ["그, 그만 하시옵소서!", "살살 만지시옵소서, 비녀 떨어지옵니다!", "나리, 소인 일하러 가야 하옵니다!"] },
  dizzy: { fx: "✦", lines: ["아이고, 어지럽사옵니다~", "하늘이 빙글빙글 도옵니다…"] },
};

function HomeScreen({ profile, jeolgi, onStart, onTile, onEditInfo }: { profile: Profile | null; jeolgi: Jeolgi | null | undefined; onStart: (mode: Mode) => void; onTile: (t: "saju" | "dex" | "fav" | "history" | "cafeteria" | "feedback") => void; onEditInfo: () => void }) {
  const tiles: ["saju" | "dex" | "fav" | "history", string, typeof Star][] = [
    ["saju", "나의 사주", CalendarDays],
    ["dex", "음식 사주풀이", ScrollText],
    ["fav", "즐겨찾기", Star],
    ["history", "추천 기록", Clock],
  ];
  const [visits, setVisits] = React.useState<number | null>(null);
  React.useEffect(() => {
    // 한 번 연 창(세션)당 한 번만 센다 — 홈으로 돌아올 때마다 오르지 않게
    const first = !sessionStorage.getItem("surapick:visited");
    sessionStorage.setItem("surapick:visited", "1");
    fetch("/api/visits", { method: first ? "POST" : "GET" }).then((r) => r.json()).then((d) => setVisits(d.count ?? null)).catch(() => {});
  }, []);
  // 오날을 누르면 통 튀고 한마디 — 빨리 여러 번 누를수록 기분이 바뀌고, 5번이면 빙글 돈다
  const [poke, setPoke] = React.useState<{ n: number; line: string; mood: OnalMood }>({ n: 0, line: "", mood: "happy" });
  const taps = React.useRef<number[]>([]);
  const hideTimer = React.useRef<number>(0);
  const pokeOnal = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2000), now];
    const c = taps.current.length;
    const mood: OnalMood = c >= 5 ? "dizzy" : c === 4 ? "fluster" : c === 3 ? "shy" : "happy";
    if (mood === "dizzy") taps.current = [];
    setPoke((p) => {
      const lines = ONAL_MOOD[mood].lines;
      let line = lines[Math.floor(Math.random() * lines.length)];
      if (line === p.line) line = lines[(lines.indexOf(line) + 1) % lines.length];
      return { n: p.n + 1, line, mood };
    });
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setPoke((p) => ({ ...p, line: "" })), 2400);
  };
  React.useEffect(() => () => window.clearTimeout(hideTimer.current), []);
  return (
    <div className="relative w-full flex flex-col items-center text-center animate-in fade-in duration-500">
      {/* 매듭 장식 */}
      <svg className="w-40 h-6" viewBox="0 0 160 24" aria-hidden>
        <path d="M0 12 H56 M104 12 H160" stroke="#8E2D2C" strokeWidth="1.5" />
        {[[80, 6], [74, 12], [86, 12], [80, 18]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="none" stroke="#8E2D2C" strokeWidth="1.8" />)}
        <circle cx="80" cy="12" r="1.8" fill="#8E2D2C" />
      </svg>
      <h1 className="font-serif text-[34px] max-[360px]:text-[29px] whitespace-nowrap leading-tight text-foreground mt-2">
        오늘의 사주 <span className="text-primary">메뉴</span> 추천
      </h1>
      <p className="text-[15px] text-foreground/80 mt-2 leading-relaxed break-keep">
        나의 사주를 바탕으로<br />오늘 어울리는 수라를 골라 드리옵니다
      </p>
      {jeolgi?.show && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-input/90 border border-border px-3.5 py-1 text-[13px] animate-in fade-in duration-500">
          <b className="font-serif text-primary">{jeolgi.hanja}</b>
          <b className="text-foreground">{jeolgi.name}</b>
          <span className="text-muted-foreground">· {jeolgi.meaning}</span>
        </p>
      )}

      {/* 오날 */}
      <div className="relative w-full h-[320px] mt-2">
        {/* 절기 땐 말풍선이 왼쪽, 오날은 오른쪽 — 서로 겹치지 않게 */}
        <div className={`absolute bottom-3 h-5 rounded-[50%] bg-[#E2D4BE] ${jeolgi?.show ? "right-0 w-[min(176px,48%)]" : "left-1/2 -translate-x-1/2 w-48"}`} />
        {/* 절기를 알기 전(첫 화면 그리는 순간)엔 비워 둬서 기본 오날이 번쩍였다 바뀌지 않게 */}
        {jeolgi !== undefined && (
          <div className={`absolute bottom-5 h-[300px] animate-bob ${jeolgi?.show ? "right-0 w-[min(170px,48%)]" : `left-1/2 -translate-x-1/2 ${jeolgi ? "w-[170px]" : "w-[124px]"}`}`}>
            <button type="button" onClick={pokeOnal} aria-label="오날 쓰다듬기" className="absolute inset-0 cursor-pointer [-webkit-tap-highlight-color:transparent]">
              {/* 다시 그리면 그림이 깜빡이니, 이름만 다른 같은 애니메이션을 번갈아 걸어 다시 재생한다 */}
              <span className={`absolute inset-0 origin-bottom ${poke.n ? `animate-onal-${poke.mood === "dizzy" ? "spin" : "poke"}${poke.n % 2}` : ""}`}>
                <Image src={jeolgi?.onal ?? "/images/nain.webp"} alt={jeolgi?.show ? `${jeolgi.name}을 맞은 수라간 나인 오날` : "수라간 나인 오날"} fill sizes="170px" className="object-contain object-bottom animate-in fade-in duration-500" priority />
              </span>
            </button>
            {poke.line && (
              <span key={`fx${poke.n}`} aria-hidden className="pointer-events-none absolute top-16 inset-x-0 z-10">
                {[[18, 0], [72, 120], [44, 240]].map(([x, d]) => (
                  <span key={x} className={`absolute animate-onal-fx text-[22px] ${poke.mood === "shy" ? "text-[#E0607E]" : poke.mood === "dizzy" ? "text-[#E3B23C]" : "text-primary"}`} style={{ left: `${x}%`, animationDelay: `${d}ms` }}>{ONAL_MOOD[poke.mood].fx}</span>
                ))}
              </span>
            )}
            {poke.line && (
              <p key={`l${poke.n}`} role="status" className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 z-20 w-max max-w-[180px] rounded-2xl bg-[#FFFBF3] border border-[#E3D3B8] px-3 py-1.5 font-serif text-[13px] leading-snug text-foreground shadow-md break-keep animate-in fade-in zoom-in-90 duration-200">
                {poke.line}
              </p>
            )}
          </div>
        )}
        {jeolgi?.show && (
          <div className="absolute left-0 top-10 w-[46%] max-w-[176px] animate-in fade-in slide-in-from-left-2 duration-700">
            <span className="absolute -top-2.5 left-3 z-10 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground shadow-sm">오날</span>
            <div className="relative rounded-[20px] bg-[#FFFBF3]/95 border border-[#E3D3B8] px-3.5 pt-4 pb-3 text-left shadow-[0_6px_16px_-8px_rgba(110,70,30,0.35)]">
              {/* 오날 쪽(오른쪽)을 가리키는 꼬리 */}
              <span aria-hidden className="absolute -right-[7px] top-7 size-3.5 rotate-45 bg-[#FFFBF3] border-t border-r border-[#E3D3B8]" />
              <p className="font-serif text-[14px] font-bold text-primary break-keep">{jeolgi.dday < 0 ? `내일은 ${jeolgi.name}이옵니다` : jeolgi.dday > 0 ? `어제는 ${jeolgi.name}이었사옵니다` : `오늘은 ${jeolgi.name}이옵니다`}</p>
              <p className="mt-1 font-serif text-[14px] leading-[1.5] text-foreground break-keep">{jeolgi.greeting}</p>
              <div className="mt-2.5 pt-2 border-t border-dashed border-[#E3D3B8]">
                <p className="text-[11px] font-bold text-accent">제철 수라</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {jeolgi.foods.map((f) => <span key={f} className="rounded-full bg-secondary px-2 py-0.5 text-[12px] font-bold text-foreground">{f}</span>)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {profile && (
        <p className="text-sm text-muted-foreground mb-2">
          <b className="text-foreground">{profile.name}</b> 나리, 어서 오시옵소서 ·{" "}
          <button type="button" onClick={onEditInfo} className="font-bold text-accent underline underline-offset-2">정보 바꾸기</button>
        </p>
      )}
      <button
        type="button"
        onClick={() => onStart("menu")}
        className="w-full h-16 rounded-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-colors flex items-center px-7 max-[360px]:px-5"
      >
        <Soup className="size-7 flex-shrink-0" aria-hidden />
        <span className="w-px h-7 bg-primary-foreground/40 mx-5 max-[360px]:mx-3" aria-hidden />
        <span className="flex-1 text-left text-lg font-bold whitespace-nowrap">오늘의 메뉴 보러가기</span>
        <ChevronRight className="size-6" aria-hidden />
      </button>

      <div className="w-full grid grid-cols-4 gap-2 mt-3">
        {tiles.map(([key, label, Icon]) => (
          <button key={key} type="button" onClick={() => onTile(key)} className="aspect-[0.95] rounded-2xl bg-input border border-border flex flex-col items-center justify-center gap-2 px-1 hover:border-primary/40 transition-colors">
            <Icon className="size-7 text-primary" strokeWidth={1.8} aria-hidden />
            <span className="text-[12.5px] font-medium text-foreground leading-tight whitespace-nowrap tracking-tight">{label}</span>
          </button>
        ))}
      </div>

      <button type="button" onClick={() => onTile("cafeteria")} className="w-full mt-2 rounded-2xl bg-input border border-border flex items-center gap-3 px-4 py-3 text-left hover:border-primary/40 transition-colors">
        <UtensilsCrossed className="size-7 text-primary flex-shrink-0" strokeWidth={1.8} aria-hidden />
        <span className="flex-1">
          <span className="block text-[15px] font-bold text-foreground">오늘의 학식</span>
          <span className="block text-[12.5px] text-muted-foreground">우리 학교·회사 식당 메뉴를 바로 보기</span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </button>

      <button type="button" onClick={() => onTile("feedback")} className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-bold text-muted-foreground hover:text-foreground transition-colors">
        <MessageSquareText className="size-4" aria-hidden /> 의견·오류 보내기
      </button>
      {visits !== null && <p className="text-[12px] text-muted-foreground">지금까지 <b className="text-foreground">{visits.toLocaleString("ko-KR")}</b>번 수라간을 찾아 주셨사옵니다</p>}

      {/* 출처 표기 */}
      <div className="mt-6">
        <Image
          src="/images/image.webp"
          alt="국가유산관리학과"
          width={110}
          height={28}
          className="opacity-50 sepia-[.3] brightness-[0.95] contrast-[0.9] mix-blend-multiply mx-auto"
        />
      </div>
    </div>
  );
}

function infoLine(d: UserData) {
  return `${d.gender === "male" ? "남" : "여"} · ${d.calendar === "lunar" ? "음력" : "양력"} ${d.year}.${d.month}.${d.day}${d.leapMonth ? "(윤)" : ""} · ${d.hour === null ? "시 모름" : `${String(d.hour).padStart(2, "0")}시`}`;
}

// 결과 화면 머리의 "정보 바꾸기" 링크
function EditInfoLink({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-1.5 inline-flex items-center gap-0.5 text-[13px] font-bold text-accent underline underline-offset-2 py-1">
      생년월일 바꾸기 <ChevronRight className="size-3.5" aria-hidden />
    </button>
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
  mode,
  initial,
  onSubmit,
  onBack,
}: {
  mode: Mode;
  initial: Profile | null;
  onSubmit: (data: UserData, remember: boolean) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [gender, setGender] = useState<"male" | "female" | "">(initial?.gender ?? "");
  const [year, setYear] = useState(initial ? String(initial.year) : "");
  const [month, setMonth] = useState(initial ? String(initial.month) : "");
  const [day, setDay] = useState(initial ? String(initial.day) : "");
  const [hour, setHour] = useState(initial && initial.hour !== null ? String(initial.hour) : "");
  const [unknownHour, setUnknownHour] = useState(initial ? initial.hour === null : false);
  const [calendar, setCalendar] = useState<"solar" | "lunar">(initial?.calendar ?? "solar");
  const [leapMonth, setLeapMonth] = useState(initial?.leapMonth ?? false);
  const [remember, setRemember] = useState(true);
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

    // 양력은 2월 30일 같은 없는 날을 바로 걸러 6초 로딩을 헛되이 보내지 않는다 (음력은 서버가 확인)
    if (calendar === "solar" && new Date(y, m - 1, d).getDate() !== d) {
      setError("달력에 없는 날짜이옵니다.");
      return;
    }

    if (!unknownHour && (h === null || isNaN(h) || h < 0 || h > 23)) {
      setError("태어난 시를 고르시거나 '모름'을 누르시오.");
      return;
    }

    setError("");
    onSubmit({ name: name.trim(), gender, calendar, leapMonth: calendar === "lunar" && leapMonth, year: y, month: m, day: d, hour: h }, mode === "profile" || remember);
  };

  const seg = (on: boolean) =>
    `h-11 rounded-xl text-sm font-medium transition-colors ${on ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`;
  const field = "text-center text-base h-12 rounded-xl bg-input border-border";
  const label = "block text-sm font-bold text-foreground mb-1.5";

  return (
    <div className="w-full max-w-md pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col items-center text-center mb-5">
        <NainFace size={64} />
        <h2 className="font-serif text-2xl font-bold text-foreground mt-3">아래 정보를 일러 주시오</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {mode === "profile" ? "한 번 넣어 두면 다음부터 바로 점지받으시옵니다" : mode === "saju" ? "나리의 사주팔자를 펼쳐 보여 드리리다" : "사주를 보아 오늘의 수라를 점지해 드리리다"}
        </p>
      </div>

      <form id="sp-form" onSubmit={handleSubmit} className="rounded-3xl bg-card p-5 space-y-5">
        <div>
          <label htmlFor="sp-name" className={label}>성함</label>
          <Input id="sp-name" type="text" placeholder="성함을 입력하시오" value={name} onChange={(e) => setName(e.target.value)} className={field} maxLength={10} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className={label}>성별</span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-secondary" role="radiogroup" aria-label="성별">
              {([["male", "남"], ["female", "여"]] as const).map(([v, t]) => (
                <button key={v} type="button" role="radio" aria-checked={gender === v} onClick={() => setGender(v)} className={seg(gender === v)}>{t}</button>
              ))}
            </div>
          </div>
          <div>
            <span className={label}>생년월일 기준</span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-secondary" role="radiogroup" aria-label="양력 음력">
              {(["solar", "lunar"] as const).map((c) => (
                <button key={c} type="button" role="radio" aria-checked={calendar === c} onClick={() => { setCalendar(c); if (c === "solar") setLeapMonth(false); }} className={seg(calendar === c)}>
                  {c === "solar" ? "양력" : "음력"}
                </button>
              ))}
            </div>
          </div>
        </div>
        {calendar === "lunar" && (
          <label className="flex items-center gap-2 -mt-2 text-sm text-muted-foreground select-none">
            <input type="checkbox" checked={leapMonth} onChange={(e) => setLeapMonth(e.target.checked)} className="accent-accent w-4 h-4" />
            윤달에 태어났나이다
          </label>
        )}

        <div>
          <span className={label}>생년월일 ({calendar === "solar" ? "양력" : "음력"})</span>
          <div className="grid grid-cols-[1.5fr_1fr_1fr] gap-2">
            <Input aria-label="출생년도" type="number" inputMode="numeric" placeholder="1990" value={year} onChange={(e) => setYear(e.target.value)} className={field} min="1900" max={new Date().getFullYear()} />
            <Input aria-label="월" type="number" inputMode="numeric" placeholder="월" value={month} onChange={(e) => setMonth(e.target.value)} className={field} min="1" max="12" />
            <Input aria-label="일" type="number" inputMode="numeric" placeholder="일" value={day} onChange={(e) => setDay(e.target.value)} className={field} min="1" max="31" />
          </div>
        </div>

        <div>
          <label htmlFor="sp-hour" className={label}>태어난 시(時)</label>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <select
              id="sp-hour"
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              disabled={unknownHour}
              className="h-12 rounded-xl bg-input border border-border px-3 text-base text-center disabled:opacity-40 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">시를 고르시오</option>
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>{String(h).padStart(2, "0")}시 · {"자축인묘진사오미신유술해"[Math.floor(((h + 1) % 24) / 2)]}시</option>
              ))}
            </select>
            <button
              type="button"
              aria-pressed={unknownHour}
              onClick={() => { setUnknownHour(!unknownHour); if (!unknownHour) setHour(""); }}
              className={`h-12 px-4 rounded-xl text-sm font-medium border transition-colors ${unknownHour ? "bg-accent text-accent-foreground border-accent" : "bg-input border-border text-muted-foreground"}`}
            >
              모름
            </button>
          </div>
          <p className="text-[13px] text-muted-foreground mt-1.5">시를 알면 더 정확한 사주 풀이가 가능하나이다</p>
        </div>

        {mode !== "profile" && (
          <label className="flex items-center gap-2 text-sm text-foreground select-none">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-accent w-4 h-4" />
            내 정보 기억하기 <span className="text-muted-foreground">(이 휴대폰에만 저장)</span>
          </label>
        )}

        {error && <p role="alert" className="text-sm text-destructive text-center">{error}</p>}

      </form>

      <FooterNav>
        <Button type="button" variant="outline" onClick={onBack} className="h-12 px-5 rounded-full text-[15px] bg-background">
          <ChevronLeft className="size-4" aria-hidden /> 이전
        </Button>
        <Button type="submit" form="sp-form" className="flex-1 h-12 rounded-full text-base font-bold hover:bg-primary/90">
          {mode === "profile" ? "저장하기" : mode === "saju" ? "사주 풀이 보기" : "메뉴 점지받기"} <ChevronRight className="size-4" aria-hidden />
        </Button>
      </FooterNav>
    </div>
  );
}

// 오날 포즈 — 화면마다 후보 중 하나를 무작위로 (화면이 열릴 때 한 번만 고른다)
const POSES = {
  think: { src: "/images/nain-think.webp", alt: "곰곰이 생각하는 오날" },
  cook: { src: "/images/nain-cook.webp", alt: "가마솥에 밥을 짓는 오날" },
  chase: { src: "/images/nain-chase.webp", alt: "개구리를 쫓아 달려가는 오날" },
  welcome: { src: "/images/nain-welcome.webp", alt: "두 팔 벌려 수라를 내미는 오날" },
  read: { src: "/images/nain-read.webp", alt: "古書를 펼쳐 읽는 오날" },
};
type PoseKey = keyof typeof POSES;
function useRandomPose(pool: PoseKey[]) {
  const [k] = useState(() => pool[Math.floor(Math.random() * pool.length)]);
  return POSES[k];
}

function LoadingScreen({ name, stage, mode }: { name: string; stage: number; mode: Mode }) {
  const pose = useRandomPose(["think", "cook", "chase"]);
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

  const stageLabels = mode === "saju" ? ["사주 펼치기", "오행 분석", "일진 대조", "풀이 정리"] : ["사주 분석", "오행 분석", "AI 해석", "메뉴 선정"];

  return (
    <div className="text-center animate-in fade-in duration-300">
      <h2 className="font-serif text-2xl font-bold text-foreground leading-snug">
        {mode === "saju" ? <>나리의 사주팔자엔<br />어떤 기운이 흐를까요?</> : <>오늘 나리께 맞는 수라는<br />무엇일까요?</>}
      </h2>
      <div className="relative w-56 h-56 mx-auto mt-14">
        <div className="absolute inset-0 rounded-full bg-card" />
        <span className="absolute left-2 top-10 text-2xl text-earth animate-pulse" aria-hidden>✦</span>
        <span className="absolute right-3 top-20 text-xl text-accent animate-pulse" style={{ animationDelay: "0.6s" }} aria-hidden>✦</span>
        <span className="absolute right-10 top-2 text-sm text-primary animate-pulse" style={{ animationDelay: "1.1s" }} aria-hidden>✦</span>
        <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[250px] h-[250px] animate-bob">
          <Image src={pose.src} alt={pose.alt} fill sizes="250px" className="object-contain object-bottom" priority />
        </div>
      </div>

      <div className="h-12 flex items-center justify-center px-4">
        <p key={`${stage}-${messageIndex}`} className="text-muted-foreground text-balance animate-in fade-in duration-500">
          {currentMessages[messageIndex]}
        </p>
      </div>

      {/* 진행 단계 */}
      <div className="mt-4 rounded-3xl bg-card p-4">
        <div className="grid grid-cols-4 gap-1.5">
          {stageLabels.map((label, i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <div className={`h-full rounded-full bg-primary transition-all duration-700 ${i < stage ? "w-full" : i === stage ? "w-1/2 animate-pulse" : "w-0"}`} />
              </div>
              <p className={`text-[13px] ${i <= stage ? "text-foreground font-bold" : "text-muted-foreground"}`}>{label}</p>
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-2 mt-4" aria-hidden>
          {OHANG_ORDER.map((k, i) => (
            <span key={k} className="w-8 h-8 flex items-center justify-center rounded-full font-serif text-xs text-white animate-pulse" style={{ background: OHANG_HEX[k], animationDelay: `${i * 0.15}s` }}>{OHANG_HANJA[k]}</span>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <AdBanner />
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
  comments?: string[]; // 후보별 한마디 (예전 응답엔 없음)
  dessert?: { name: string; image: string } | null;
}

function Pillars({ saju }: { saju: SajuResult["saju"] }) {
  return (
    <div className="grid grid-cols-4 gap-1.5 text-center">
      {([
        ["시주", saju.hourPillar, saju.hanja.hour],
        ["일주", saju.dayPillar, saju.hanja.day],
        ["월주", saju.monthPillar, saju.hanja.month],
        ["년주", saju.yearPillar, saju.hanja.year],
      ] as [string, string | null, string | null][]).map(([label, ko, hj]) => (
        <div key={label} className={`rounded-xl py-2.5 ${label === "일주" ? "bg-accent text-accent-foreground" : "bg-background"}`}>
          <p className={`text-xs ${label === "일주" ? "opacity-85" : "text-muted-foreground"}`}>{label}</p>
          <p className="font-serif text-xl font-bold leading-snug">{hj ?? "—"}</p>
          <p className={`text-xs ${label === "일주" ? "opacity-85" : "text-muted-foreground"}`}>{ko ?? "모름"}</p>
        </div>
      ))}
    </div>
  );
}

// 다섯 칸 게이지 — 가장 큰 값을 다섯 칸으로 놓고 칸 수로 보여 준다
function OhangBars({ scores, mark, markLabel, desc }: { scores: Record<OhangKey, number>; mark: OhangKey; markLabel: string; desc?: (k: OhangKey) => string }) {
  const max = Math.max(1, ...OHANG_ORDER.map((x) => scores[x] ?? 0));
  return (
    <div className="space-y-3">
      {OHANG_ORDER.map((k) => {
        const v = scores[k] ?? 0;
        const filled = v <= 0 ? 0 : Math.max(1, Math.round((v / max) * 5));
        return (
          <div key={k}>
            <div className="flex items-center gap-2.5">
              <span className="w-12 font-serif font-bold text-foreground whitespace-nowrap">{OHANG_LABEL[k]}<span className="text-muted-foreground font-normal text-sm">{OHANG_HANJA[k]}</span></span>
              <div className="flex-1 grid grid-cols-5 gap-1" role="img" aria-label={`${OHANG_LABEL[k]} ${filled}/5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className="h-3 rounded-sm" style={{ background: i < filled ? OHANG_HEX[k] : "var(--secondary)" }} />
                ))}
              </div>
              <span className="w-10 text-right text-[13px] tabular-nums whitespace-nowrap">
                {k === mark ? <b className="text-primary">{markLabel}</b> : <span className="text-muted-foreground">{v.toFixed(1)}</span>}
              </span>
            </div>
            {desc && <p className="text-[13px] text-muted-foreground leading-relaxed mt-1 pl-[58px] break-keep">{desc(k)}</p>}
          </div>
        );
      })}
    </div>
  );
}


// 사주 풀이 화면 — /api/saju 응답을 그대로 쓰고, 메뉴는 버튼 한 번으로 이어 본다
function SajuScreen({ result, cats, onShowMenu, onRestart, onEditInfo }: { result: SajuResult; cats: FortuneKey[]; onShowMenu: () => void; onRestart: () => void; onEditInfo: () => void }) {
  const pose = useRandomPose(["read", "welcome"]);
  const dm = result.saju.dayMaster;
  const o = result.ohang;
  const fortunes = computeFortunes(
    { dayMaster: dm.ohang, gender: result.gender === "남" ? "남" : "여", todayScores: o.todayScores, seed: `${result.saju.solarDate}|${result.saju.hourPillar ?? "-"}|${result.today.solar}` },
    cats,
  );
  const card = "rounded-3xl bg-card p-5";
  return (
    <div className="w-full max-w-sm pb-28 space-y-4 animate-in fade-in zoom-in-95 duration-500">
      {/* 머리 */}
      <div className="flex items-end gap-3">
        <div className="relative w-[110px] h-[214px] flex-shrink-0">
          <Image src={pose.src} alt={pose.alt} fill sizes="110px" className="object-contain object-bottom" priority />
        </div>
        <div className="flex-1 mb-6">
          <p className="text-[13px] text-accent font-bold">{result.gender} · 양력 {result.saju.solarDate}</p>
          <h2 className="font-serif text-2xl font-bold text-foreground leading-snug mt-1">{result.name} 나리의<br />사주팔자</h2>
          <p className="text-[13px] text-muted-foreground mt-1.5 break-keep">오날이 古書를 펼쳐 읽어 드리옵니다</p>
          <EditInfoLink onClick={onEditInfo} />
        </div>
      </div>

      <FortuneView fortunes={fortunes} />

      <h3 className="font-serif text-xl text-foreground pt-4">사주 원국 자세히</h3>
      <section className={card}>
        <h3 className="font-serif font-bold text-foreground mb-3">네 기둥</h3>
        <Pillars saju={result.saju} />
        <p className="text-[13px] text-muted-foreground text-center leading-relaxed mt-3">
          음력 {result.saju.lunarDate}{!result.saju.hourPillar && " · 태어난 시를 몰라 시주는 비워 두었사옵니다"}
        </p>
      </section>

      <section className={card}>
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center font-serif text-2xl text-white" style={{ background: OHANG_HEX[dm.ohang] }}>{dm.hanja}</span>
          <div>
            <p className="text-[13px] text-muted-foreground">나리의 본바탕 (일간)</p>
            <h3 className="font-serif text-xl font-bold text-foreground">{dm.hangul}({dm.hanja}) · {dm.ohangName}의 기운</h3>
          </div>
        </div>
        <p className="text-[15px] leading-[1.75] text-foreground mt-3 break-keep">
          나리는 <b>{OHANG_TRAITS[dm.ohang].nature}</b>을 타고나셨사옵니다.
        </p>
      </section>

      <section className={card}>
        <h3 className="font-serif font-bold text-foreground">타고난 오행</h3>
        <p className="text-[13px] text-muted-foreground mt-0.5 mb-3">사주 여덟 글자에 담긴 다섯 기운의 크기</p>
        <OhangBars scores={o.scores} mark={o.dominant} markLabel="강함" desc={(k) => OHANG_TRAITS[k].nature} />
        <p className="text-sm leading-[1.7] text-foreground mt-3 break-keep">
          가장 강한 것은 <b style={{ color: OHANG_HEX[o.dominant] }}>{o.dominantName}</b>, 곧 {OHANG_TRAITS[o.dominant].nature}이옵니다.
        </p>
      </section>

      <section className={card}>
        <h3 className="font-serif font-bold text-foreground">오늘의 기운</h3>
        <p className="text-[13px] text-muted-foreground mt-0.5 mb-3">오늘 일진 {result.today.dayPillar} · {result.today.jieQi} 절기를 더한 기운</p>
        <OhangBars scores={o.todayScores} mark={o.lacking} markLabel="부족" />
        <div className="mt-4 rounded-2xl bg-background p-4 flex items-start gap-3">
          <span className="w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center font-serif text-lg text-white" style={{ background: OHANG_HEX[o.lacking] }}>{OHANG_HANJA[o.lacking]}</span>
          <p className="text-sm leading-[1.7] text-foreground break-keep">
            오늘은 <b className="text-primary">{o.lackingName}</b>의 기운이 가장 모자라옵니다. {OHANG_TRAITS[o.lacking].needs} 하옵니다.
          </p>
        </div>
      </section>

      <p className="text-[13px] text-muted-foreground text-center leading-relaxed px-2">
        ✦ 본 풀이는 사주 명리를 바탕으로 재미로 드리는 참고 콘텐츠이옵니다
      </p>

      <FooterNav>
        <Button onClick={onRestart} variant="outline" className="h-12 px-4 text-[15px] rounded-full">
          처음으로
        </Button>
        <Button onClick={onShowMenu} className="flex-1 h-12 text-base font-bold rounded-full hover:bg-primary/90">
          {o.lackingName} 채울 메뉴 보기
        </Button>
      </FooterNav>
    </div>
  );
}

// 좋아요/싫어요 — 기기에 저장해 다음 추천부터 개인 맞춤 점수로 쓴다 (scoring.ts preference)
function PrefButtons({ food }: { food: string }) {
  const [v, setV] = useState<Pref | 0>(0);
  React.useEffect(() => { setV(loadPrefs()[food] ?? 0); }, [food]);
  const btn = (on: boolean) => `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 max-[360px]:px-3 py-2 text-sm font-bold transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-input text-foreground"}`;
  return (
    <div className="flex items-center justify-between mt-2.5">
      <button type="button" aria-pressed={v === -1} onClick={() => setV(togglePref(food, -1))} className={btn(v === -1)}>
        <ThumbsDown className="size-4" fill={v === -1 ? "currentColor" : "none"} aria-hidden /> 별로예요
      </button>
      <span className="px-2 text-center text-[12px] text-muted-foreground break-keep max-[360px]:hidden">다음 추천에 반영하옵니다</span>
      <button type="button" aria-pressed={v === 1} onClick={() => setV(togglePref(food, 1))} className={btn(v === 1)}>
        <ThumbsUp className="size-4" fill={v === 1 ? "currentColor" : "none"} aria-hidden /> 좋아요
      </button>
    </div>
  );
}

// 식후 디저트 — 밥과 같은 부족 오행을 한 번 더 채우는 입가심. 근처 카페는 눌렀을 때만 찾는다
function DessertCard({ dessert, lackingName, location, onRequestLocation }: { dessert: { name: string; image: string }; lackingName: string; location: { lat: number; lon: number } | null; onRequestLocation: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 rounded-3xl bg-card p-4">
      <p className="font-serif font-bold text-foreground">식후 디저트</p>
      <img src={dessert.image} alt={dessert.name} className="mt-3 w-full aspect-[4/3] rounded-2xl object-cover" />
      <p className="mt-3 font-serif text-lg font-bold text-foreground">{dessert.name}</p>
      <p className="text-[13px] text-muted-foreground break-keep">{lackingName} 기운을 한 번 더 채우는 입가심이옵니다.</p>
      {!open && (
        <Button variant="outline" onClick={() => setOpen(true)} className="mt-3 w-full h-11 rounded-full bg-background">
          근처에서 {dessert.name} 찾기
        </Button>
      )}
      {open && <NearbyPlaces food={dessert.name} location={location} onRequestLocation={onRequestLocation} />}
    </div>
  );
}

function ResultScreen({
  result,
  onRestart,
  onEditInfo,
  location,
  onRequestLocation,
}: {
  result: SajuResult;
  onRestart: () => void;
  onEditInfo: () => void;
  location: { lat: number; lon: number } | null;
  onRequestLocation: () => void;
}) {
  const [pick, setPick] = useState(0);
  const pose = useRandomPose(["welcome", "cook"]);
  const [showSaju, setShowSaju] = useState(false);
  const candidates = result.candidates?.length ? result.candidates : [result.selectedFood];
  const food = candidates[pick % candidates.length];
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const resultCardRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;
  const ohangHex = OHANG_HEX[result.dominantOhang] || OHANG_HEX.WOOD;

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
        // html2canvas 가 이 글꼴의 낱말 폭·기준선을 잘못 재서 띄어쓰기가 붙고 태그 글자가 잘린다 → 저장용 복사본만 보정
        onclone: (doc) => {
          const card = doc.querySelector<HTMLElement>("[data-export-card]");
          if (card) card.style.letterSpacing = "0.01px"; // 글자 단위로 그리게 해 띄어쓰기 유지
          doc.querySelectorAll<HTMLElement>("[data-export-tag]").forEach((t) => { t.style.paddingTop = "0px"; t.style.paddingBottom = "8px"; });
        },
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
    <div className="w-full max-w-sm pb-28 animate-in fade-in zoom-in-95 duration-500">
      {/* 머리 — 두 팔 벌려 수라를 대령하는 오날 */}
      <div className="flex items-end gap-2 mb-3">
        <div className="relative w-[120px] h-[176px] flex-shrink-0">
          <Image src={pose.src} alt={pose.alt} fill sizes="120px" className="object-contain object-bottom" priority />
        </div>
        <div className="flex-1 mb-5">
          <p className="text-[13px] text-accent font-bold">오날이 점지한 수라</p>
          <h2 className="font-serif text-2xl text-foreground leading-snug mt-1 break-keep">{result.name} 나리,<br />오늘의 수라이옵니다</h2>
          <EditInfoLink onClick={onEditInfo} />
        </div>
      </div>

      {/* 결과 카드 — 이미지 저장(html2canvas)이 읽을 수 있게 색은 hex/rgba 로만 쓴다 */}
      <div ref={resultCardRef} data-export-card className="relative overflow-hidden rounded-3xl bg-[#FFFDF8] border border-[#E2D4BE] shadow-xl">
        <div className="relative w-full aspect-[4/3]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={food.image} alt={food.name} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(36,29,26,0.7) 0%, rgba(36,29,26,0) 40%)" }} />
          <div className="absolute top-0 left-0 right-0 px-4 pt-3 flex justify-between items-center text-[#FAF5EC] text-xs">
            <span className="font-serif text-base font-bold">수라 PICK</span>
            <span className="flex items-center gap-1">
              {dateStr} · <WeatherIcon type={result.weather.type} /> {result.weather.temp}°C {result.weather.desc}
            </span>
          </div>
        </div>

        <div className="px-5 pt-5 pb-3 text-center">
          <span data-export-tag className="inline-block rounded-full px-3.5 py-1 text-[13px] font-bold text-[#FAF5EC]" style={{ background: ohangHex }}>
            모자란 {result.ohangName} 기운을 채우는 수라
          </span>
          <h2 className="font-serif text-[#241D1A] text-3xl font-bold mt-2 text-balance">{food.name}</h2>
          <p className="text-[#6E6058] text-[15px] mt-1">{result.name} 나리께 대령이오</p>
        </div>

        <div className="mx-4 mb-4 rounded-2xl bg-[#F2E8D8] p-4">
          <div className="flex items-center gap-2.5 mb-2.5">
            <NainFace size={44} />
            <p className="font-serif font-bold text-[15px] text-[#8E2D2C]">오날의 한마디</p>
          </div>
          <p className="text-[#241D1A] text-[15px] leading-[1.75] text-left break-keep">
            {result.comments?.[pick % candidates.length] ?? (pick === 0 ? result.memeComment : result.memeComment.split(result.selectedFood.name).join(food.name))}
          </p>
        </div>

        <div className="border-t border-dashed border-[#E2D4BE] py-2.5 text-center">
          <p className="font-serif text-[#8E2D2C] text-[13px]">수라간 오날이 점지한 오늘의 수라</p>
        </div>
      </div>

      <PrefButtons food={food.name} />
      <NearbyTop3 food={food.name} location={location} onRequestLocation={onRequestLocation} />

      {/* 다른 후보 — 썸네일로 바로 고른다 */}
      {candidates.length > 1 && (
        <div className="mt-4">
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="font-serif font-bold text-foreground">다른 후보</h3>
            <span className="text-[13px] text-muted-foreground">눌러서 바꾸기</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {candidates.map((c, i) => (
              <button
                key={c.name}
                type="button"
                aria-pressed={pick === i}
                onClick={() => setPick(i)}
                className={`rounded-2xl overflow-hidden bg-card text-left border-2 transition-colors ${pick === i ? "border-accent" : "border-transparent"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" className="w-full aspect-square object-cover" />
                <p className={`px-2.5 py-2 text-sm truncate ${pick === i ? "text-accent font-bold" : "text-foreground"}`}>{c.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 사주 풀이 */}
      <div className="mt-4 rounded-3xl bg-card p-4">
        <button type="button" aria-expanded={showSaju} onClick={() => setShowSaju(!showSaju)} className="w-full flex items-center justify-between">
          <span className="text-left">
            <span className="block font-serif font-bold text-foreground">나리의 사주 풀이</span>
            {!showSaju && <span className="block text-[13px] text-muted-foreground mt-0.5">왜 이 음식인지 오행으로 보여 드리리다</span>}
          </span>
          <span className="text-[13px] text-accent font-medium shrink-0">{showSaju ? "접기 ▲" : "펼치기 ▼"}</span>
        </button>
        {showSaju && result.ohang && (
          <div className="mt-3 space-y-3 animate-in fade-in duration-200">
            <Pillars saju={result.saju} />
            <p className="text-[13px] text-muted-foreground text-center leading-relaxed">
              양력 {result.saju.solarDate} · 음력 {result.saju.lunarDate}
              <br />
              일간 {result.saju.dayMaster.hangul}({result.saju.dayMaster.hanja}) {result.saju.dayMaster.ohangName}
            </p>
            <div className="rounded-2xl bg-background p-3">
              <p className="text-[13px] text-muted-foreground mb-1">오늘의 오행 기운</p>
              <OhangBars scores={result.ohang.todayScores} mark={result.ohang.lacking} markLabel="부족" />
            </div>
            <p className="text-sm text-foreground leading-[1.7] break-keep">
              타고난 기운 중 가장 강한 것은 <b className="text-foreground">{result.ohang.dominantName}</b>. 오늘 일진 {result.today.dayPillar}({result.today.jieQi} 절기)까지 더해 보니
              <b className="text-primary"> {result.ohang.lackingName}</b>의 기운이 가장 모자라, 이를 채우는 음식을 올렸사옵니다.
            </p>
          </div>
        )}
      </div>

      {/* 주변 식당 + 앱 호출 */}
      <NearbyPlaces food={food.name} location={location} onRequestLocation={onRequestLocation} />

      {result.dessert && <DessertCard dessert={result.dessert} lackingName={result.ohang?.lackingName ?? result.ohangName} location={location} onRequestLocation={onRequestLocation} />}

      {/* 공유 시트 */}
      {showShareMenu && (
        <div className="fixed inset-0 z-40 bg-black/30 animate-in fade-in duration-200" onClick={() => setShowShareMenu(false)}>
          <div
            role="dialog"
            aria-label="공유하기"
            className="absolute left-0 right-0 bottom-0 mx-auto max-w-md bg-background rounded-t-3xl p-3 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-1 animate-in slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-border mx-auto mb-2" />
            {([
              ["🔗", "링크 복사", copied ? "복사되었습니다!" : "URL과 함께 복사", handleCopyLink],
              ["📸", "인스타그램 스토리", "텍스트 복사하기", handleShareInstagram],
              ["💾", "이미지로 저장", isSaving ? "저장 중..." : "결과 카드를 이미지로 다운로드", handleSaveImage],
            ] as [string, string, string, () => void][]).map(([icon, title, sub, fn]) => (
              <button key={title} onClick={fn} disabled={title === "이미지로 저장" && isSaving} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-card transition-colors text-left disabled:opacity-50">
                <span className="text-xl">{icon}</span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-[13px] text-muted-foreground">{sub}</p>
                </div>
              </button>
            ))}
            <button onClick={() => setShowShareMenu(false)} className="w-full text-center text-muted-foreground py-3">닫기</button>
          </div>
        </div>
      )}

      {/* 하단 고정 버튼 — 긴 결과를 내려도 공유·다시하기가 늘 보이게 */}
      <FooterNav>
        <Button onClick={onRestart} variant="outline" className="h-12 px-4 text-[15px] rounded-full">
          다시 점지
        </Button>
        <Button onClick={handleNativeShare} className="flex-1 h-12 text-base font-bold rounded-full hover:bg-primary/90">
          공유하기
        </Button>
      </FooterNav>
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
      <NainFace size={128} className="mx-auto grayscale-[40%]" />
      <div className="space-y-2">
        <h2 className="font-serif text-xl font-bold text-foreground">아이고, 문제가 생겼나이다</h2>
        <p className="text-muted-foreground text-sm">{message}</p>
      </div>
      <Button onClick={onRetry} className="h-12 px-8 rounded-2xl text-base">
        다시 시도하기
      </Button>
    </div>
  );
}

export default function SuraPick() {
  const [step, setStep] = useState<"home" | "input" | "pick" | "loading" | "result" | "saju" | "error" | "my" | "dex" | "fav" | "history" | "cafeteria" | "feedback">("home");
  const [profile, setProfile] = useState<Profile | null>(null);
  // undefined = 아직 계산 전, null = 표 범위 밖(기본 그림). ?jeolgi=동지 로 미리보기 가능
  const [jeolgi, setJeolgi] = useState<Jeolgi | null | undefined>(undefined);
  React.useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("jeolgi");
    setJeolgi(jeolgiOn((preview && jeolgiStartThisYear(preview)) || new Date()));
  }, []);
  const [cats, setCats] = useState<FortuneKey[]>([]);
  const [pending, setPending] = useState<UserData | null>(null); // 이번에 쓸 정보 (저장 안 하고 넣은 경우 포함)
  const [profileBack, setProfileBack] = useState<"home" | "my">("my"); // 내 정보 고친 뒤 돌아갈 곳
  const [favs, setFavs] = useState<FavItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  React.useEffect(() => { setProfile(loadProfile()); }, []);
  // 탭 화면을 열 때마다 기기 저장소에서 다시 읽는다 (결과 화면에서 담은 것이 바로 보이게)
  React.useEffect(() => {
    if (step === "fav") setFavs(loadFavs());
    if (step === "history") setHistory(loadHistory());
    window.scrollTo(0, 0);
  }, [step]);
  const [mode, setMode] = useState<Mode>("menu");
  const [result, setResult] = useState<SajuResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [userName, setUserName] = useState("");
  const [loadingStage, setLoadingStage] = useState(0);
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<"pending" | "granted" | "denied">("pending");
  // 기본 끔 — 팀이 직접 녹음한 오날 목소리가 들어오면 켬으로 바꾼다 (VOICE_DEFAULT_ON)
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

  // m·loc 은 인자로 받는다 — 시작 버튼에서 setMode/위치 직후 바로 부르면 state 가 아직 옛값이다
  const analyzeSaju = async (data: UserData, m: Mode = mode, loc: { lat: number; lon: number } | null = userLocation) => {
    setUserName(data.name);
    setStep("loading");
    setLoadingStage(0);
    const startedAt = Date.now();

    try {
      // Stage 0: 사주 분석 시작
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setLoadingStage(1);

      // Stage 1: 오행 분석
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setLoadingStage(2);

      // 날씨 가져오기 (GPS 또는 기본)
      let currentWeather;
      if (loc) {
        currentWeather = await fetchRealWeather(loc.lat, loc.lon);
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
          prefs: loadPrefs(),
          avoid: loadAvoid(),
          nowHour: new Date().getHours(),
          // 지역 명물용 — 동네 수준(소수 둘째 자리, 약 1km)으로만 보낸다
          loc: loc ? { lat: Math.round(loc.lat * 100) / 100, lon: Math.round(loc.lon * 100) / 100 } : null,
        }),
      });

      setLoadingStage(3);

      // Stage 3: 메뉴 선정 — 로딩 배너가 보이도록 전체 로딩을 LOADING_MS 이상 유지 (이 단계도 최소 1초)
      await new Promise((resolve) => setTimeout(resolve, Math.max(1000, LOADING_MS - (Date.now() - startedAt))));

      const json = await response.json();

      if (json.success) {
        pushRecent((json.data.candidates ?? []).map((c: { name: string }) => c.name));
        setResult(json.data);
        const top = json.data.candidates?.[0] ?? json.data.selectedFood;
        if (top) addHistory({ at: new Date().toISOString(), food: top.name, image: top.image, ohang: json.data.dominantOhang, name: json.data.name });
        setStep(m === "saju" ? "saju" : "result");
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
  const requestLocation = (onDone?: (loc: { lat: number; lon: number } | null) => void) => {
    if (!("geolocation" in navigator)) { setLocationPermission("denied"); onDone?.(null); return; }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = { lat: position.coords.latitude, lon: position.coords.longitude };
        setUserLocation(loc);
        setLocationPermission("granted");
        onDone?.(loc);
      },
      () => { setLocationPermission("denied"); onDone?.(null); },
      { timeout: 8000, maximumAge: 60000 }
    );
  };

  // 저장된 내 정보가 있으면 입력을 건너뛰고 바로 점지
  const handleStart = (m: Mode) => {
    setMode(m);
    playIntro();
    setPending(null);
    const go = (loc: { lat: number; lon: number } | null) => {
      if (!profile) setStep("input");
      else if (m === "saju") setStep("pick");
      else analyzeSaju(profile, m, loc);
    };
    if (locationPermission === "pending") requestLocation(go);
    else go(userLocation);
  };
  const handleInput = (data: UserData, remember: boolean) => {
    if (remember) { saveProfile(data); setProfile(data); }
    if (mode === "profile") setStep(profileBack);
    else if (mode === "saju") { setPending(data); setStep("pick"); }
    else { setPending(data); analyzeSaju(data); }
  };
  const editProfile = (back: "home" | "my" = "my") => { setProfileBack(back); setMode("profile"); setStep("input"); };
  // 결과에서 생년월일을 바꿔 다시 보기 — 지금 쓴 정보를 미리 채운 입력 화면으로
  const reenter = (m: Mode) => { setMode(m); setStep("input"); };
  const onTab = (t: Tab) => {
    if (t === "home") setStep("home");
    else if (t === "my") setStep("my");
    else handleStart(t);
  };
  const HUB = ["home", "my", "dex", "fav", "history", "cafeteria", "feedback"] as const;
  const isHub = (HUB as readonly string[]).includes(step);
  const HUB_TITLE: Record<string, string> = { my: "마이", dex: "음식 사주풀이", fav: "즐겨찾기", history: "추천 기록", cafeteria: "오늘의 학식", feedback: "의견·오류 보내기" };

  return (
    <main className={`relative isolate min-h-screen flex flex-col ${step === "home" ? "" : "bg-background bg-[radial-gradient(ellipse_at_top,#F2E8D8_0%,transparent_60%)]"}`}>
      {step === "home" && (
        <div aria-hidden className="fixed inset-0 -z-10 bg-[#FAF5EC] bg-cover bg-top transition-opacity duration-500" style={{ backgroundImage: jeolgi === undefined ? "none" : `url('${jeolgi?.bg ?? "/images/bg-home.webp"}')` }} />
      )}
      {step !== "home" && (
        <TopBar
          onHome={() => setStep("home")}
          title={HUB_TITLE[step] ?? (step === "error" ? "수라 PICK" : mode === "profile" ? "내 정보" : step === "result" || mode === "menu" ? "오늘의 수라 점지" : "사주 풀이")}
          step={mode === "profile" || isHub ? undefined : mode === "saju" && step !== "result"
            ? ({ input: "1 / 4", pick: "2 / 4", loading: "3 / 4", saju: "4 / 4" } as Record<string, string>)[step]
            : ({ input: "1 / 3", loading: "2 / 3", result: "3 / 3" } as Record<string, string>)[step]}
        />
      )}
      <div className={`w-full max-w-md mx-auto flex-1 flex flex-col items-center px-4 ${step === "loading" || step === "error" ? "justify-center py-8" : step === "home" ? "pt-6" : "py-5"} ${isHub ? "pb-28" : ""}`}>
        {step === "home" && <HomeScreen profile={profile} jeolgi={jeolgi} onEditInfo={() => editProfile("home")} onStart={handleStart} onTile={(t) => (t === "saju" ? handleStart("saju") : setStep(t))} />}
        {step === "my" && (
          <MyScreen profile={profile} onEdit={() => editProfile("my")} onDelete={() => { clearProfile(); setProfile(null); }} voiceOn={voiceOn} onToggleVoice={toggleVoice} version={APP_VERSION} />
        )}
        {step === "dex" && <DexScreen />}
        {step === "fav" && <FavScreen favs={favs} onChange={() => setFavs(loadFavs())} onGoDex={() => setStep("dex")} />}
        {step === "cafeteria" && <CafeteriaScreen />}
        {step === "feedback" && <FeedbackScreen version={APP_VERSION} />}
        {step === "history" && <HistoryScreen items={history} onClear={() => { clearHistory(); setHistory([]); }} onStart={() => handleStart("menu")} />}
        {step === "input" && (
          <>
            {locationPermission === "granted" && (
              <div className="mb-4 py-2 px-3 bg-accent/10 rounded-full text-center text-[13px] text-accent">
                위치 정보 사용 중 - 실제 날씨가 반영됩니다
              </div>
            )}
            {locationPermission === "denied" && (
              <div className="mb-4 py-2 px-3 bg-muted rounded-full text-center text-[13px] text-muted-foreground">
                위치 정보 없음 - 기본 날씨로 진행됩니다
              </div>
            )}
            <InputScreen mode={mode} initial={mode === "profile" ? profile : pending ?? profile} onSubmit={handleInput} onBack={() => setStep(mode === "profile" ? profileBack : "home")} />
          </>
        )}
        {step === "pick" && (
          <>
            {(pending ?? profile) && (
              <div className="w-full flex items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3 mb-5">
                <div className="min-w-0">
                  <p className="font-bold text-foreground truncate">{(pending ?? profile)!.name} 나리</p>
                  <p className="text-[13px] text-muted-foreground">{infoLine((pending ?? profile)!)}</p>
                </div>
                <button type="button" onClick={() => setStep("input")} className="flex-shrink-0 rounded-full border border-border bg-input px-3.5 py-1.5 text-sm font-bold text-foreground">바꾸기</button>
              </div>
            )}
            <FortunePick selected={cats} onChange={setCats} />
            <FooterNav>
              <Button type="button" variant="outline" onClick={() => setStep(pending || !profile ? "input" : "home")} className="h-12 px-5 rounded-full text-[15px] bg-background">
                <ChevronLeft className="size-4" aria-hidden /> 이전
              </Button>
              <Button type="button" disabled={!cats.length} onClick={() => { const d = pending ?? profile; if (d) analyzeSaju(d, "saju"); }} className="flex-1 h-12 rounded-full text-base font-bold hover:bg-primary/90">
                {cats.length ? `운세 ${cats.length}가지 보기` : "운세를 고르시오"} <ChevronRight className="size-4" aria-hidden />
              </Button>
            </FooterNav>
          </>
        )}
        {step === "loading" && <LoadingScreen name={userName || "나리"} stage={loadingStage} mode={mode} />}
        {step === "saju" && result && (
          <SajuScreen result={result} cats={cats} onEditInfo={() => reenter("saju")} onShowMenu={() => { setStep("result"); window.scrollTo(0, 0); }} onRestart={() => setStep("home")} />
        )}
        {step === "result" && result && (
          <ResultScreen result={result} onEditInfo={() => reenter("menu")} onRestart={() => setStep("home")} location={userLocation} onRequestLocation={() => requestLocation()} />
        )}
        {step === "error" && (
          <ErrorScreen message={errorMessage} onRetry={() => setStep("input")} />
        )}
        {(step === "loading" || step === "error") && <p className="text-center text-[11px] text-muted-foreground/70 mt-6">수라 PICK v{APP_VERSION}</p>}
      </div>
      {isHub && <TabBar active={step === "home" ? "home" : step === "my" ? "my" : null} onTab={onTab} />}
    </main>
  );
}
