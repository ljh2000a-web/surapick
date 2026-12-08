"use client";

// 하단 탭과 그 안의 화면들 — 마이 · 추천 기록 · 즐겨찾기 · 음식 사주풀이(오행 도감)
import { useEffect, useState } from "react";
import { House, Soup, CalendarDays, User, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FOOD_DATA } from "@/lib/saju/foods";
import { OHANG_TRAITS } from "@/lib/saju/comments";
import { openKakaoMapSearch, openNaverMapSearch } from "@/lib/deeplinks";
import { OHANG_HEX, OHANG_HANJA, OHANG_LABEL, OHANG_ORDER, type OhangKey } from "@/lib/ohang-ui";
import { isFav, loadAvoid, saveAvoid, toggleFav, type FavItem, type HistoryItem, type Profile } from "@/lib/storage";
import { AVOID_CATS, type Avoid } from "@/lib/saju/avoid";

export type Tab = "home" | "menu" | "saju" | "my";

export function TabBar({ active, onTab }: { active: Tab | null; onTab: (t: Tab) => void }) {
  const items: [Tab, string, typeof House][] = [
    ["home", "홈", House],
    ["menu", "메뉴 추천", Soup],
    ["saju", "나의 사주", CalendarDays],
    ["my", "마이", User],
  ];
  return (
    <nav className="fixed left-0 right-0 bottom-0 z-30 bg-input border-t border-border rounded-t-3xl shadow-[0_-4px_16px_rgba(36,29,26,0.06)] pb-[env(safe-area-inset-bottom)]" aria-label="주 메뉴">
      <div className="max-w-md mx-auto grid grid-cols-4">
        {items.map(([key, label, Icon]) => {
          const on = active === key;
          return (
            <button key={key} type="button" onClick={() => onTab(key)} aria-current={on ? "page" : undefined} className={`h-16 flex flex-col items-center justify-center gap-1 text-[13px] ${on ? "text-primary font-bold" : "text-muted-foreground"}`}>
              <Icon className="size-6" strokeWidth={on ? 2.4 : 1.8} aria-hidden />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function OhangTag({ k, small = false }: { k: OhangKey; small?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-full font-bold text-[#FAF5EC] ${small ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-[13px]"}`} style={{ background: OHANG_HEX[k] }}>
      {OHANG_LABEL[k]}({OHANG_HANJA[k]})
    </span>
  );
}

// 음식 한 가지를 크게 보여 주는 시트 — 도감·기록·즐겨찾기에서 같이 쓴다
export function FoodSheet({ food, onClose, onFavChange }: { food: FavItem; onClose: () => void; onFavChange?: () => void }) {
  const [fav, setFav] = useState(() => isFav(food.food));
  return (
    <div className="fixed inset-0 z-40 bg-black/30 animate-in fade-in duration-200" onClick={onClose}>
      <div
        role="dialog"
        aria-label={food.food}
        className="absolute left-0 right-0 bottom-0 mx-auto max-w-md bg-background rounded-t-3xl overflow-hidden pb-[calc(1rem+env(safe-area-inset-bottom))] animate-in slide-in-from-bottom-4 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={food.image} alt="" className="w-full aspect-[16/10] object-cover" />
        <div className="px-5 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <OhangTag k={food.ohang} />
              <h2 className="font-serif text-3xl text-foreground mt-2">{food.food}</h2>
            </div>
            <button
              type="button"
              aria-pressed={fav}
              onClick={() => { setFav(toggleFav(food)); onFavChange?.(); }}
              className={`mt-1 inline-flex items-center gap-1 rounded-full border px-3 py-2 text-sm font-bold ${fav ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}
            >
              <Star className="size-4" fill={fav ? "currentColor" : "none"} aria-hidden /> {fav ? "담음" : "즐겨찾기"}
            </button>
          </div>
          <p className="text-[15px] leading-[1.7] text-foreground mt-3 break-keep">{OHANG_TRAITS[food.ohang].foodReason}.</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <Button variant="outline" className="h-12 rounded-full text-[15px]" onClick={() => openKakaoMapSearch(food.food)}>
              <MapPin className="size-4" aria-hidden /> 카카오맵
            </Button>
            <Button variant="outline" className="h-12 rounded-full text-[15px]" onClick={() => openNaverMapSearch(food.food)}>
              <MapPin className="size-4" aria-hidden /> 네이버지도
            </Button>
          </div>
          <button type="button" onClick={onClose} className="w-full text-center text-muted-foreground py-3 mt-1">닫기</button>
        </div>
      </div>
    </div>
  );
}

function FoodGrid({ items, onPick }: { items: FavItem[]; onPick: (f: FavItem) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((f) => (
        <button key={f.ohang + f.food} type="button" onClick={() => onPick(f)} className="rounded-2xl overflow-hidden bg-card text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.image} alt="" loading="lazy" className="w-full aspect-square object-cover" />
          <p className="px-2.5 py-2 text-sm text-foreground truncate">{f.food}</p>
        </button>
      ))}
    </div>
  );
}

function Empty({ title, sub, action }: { title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-8 text-center">
      <p className="font-serif text-xl text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground mt-2 break-keep">{sub}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// 음식 사주풀이 — 오행별 음식 도감
export function DexScreen() {
  const [k, setK] = useState<OhangKey>("WOOD");
  const [open, setOpen] = useState<FavItem | null>(null);
  const items = FOOD_DATA[k].map((f) => ({ food: f.name, image: f.image, ohang: k }));
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-300">
      <div>
                <p className="text-[15px] text-muted-foreground">어떤 음식이 어떤 기운을 채우는지 살펴보시오</p>
      </div>
      <div className="grid grid-cols-5 gap-1.5" role="tablist" aria-label="오행">
        {OHANG_ORDER.map((o) => (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={k === o}
            onClick={() => setK(o)}
            className={`h-14 rounded-2xl flex flex-col items-center justify-center font-bold transition-colors ${k === o ? "text-white" : "bg-card text-foreground"}`}
            style={k === o ? { background: OHANG_HEX[o] } : undefined}
          >
            <span className="font-serif text-lg leading-none">{OHANG_HANJA[o]}</span>
            <span className="text-xs mt-1">{OHANG_LABEL[o]}</span>
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-card p-4">
        <p className="text-[15px] text-foreground leading-relaxed break-keep">
          <b style={{ color: OHANG_HEX[k] }}>{OHANG_LABEL[k]}({OHANG_HANJA[k]})</b> — {OHANG_TRAITS[k].nature}
        </p>
        <p className="text-[13px] text-muted-foreground mt-1">{items.length}가지 수라</p>
      </div>
      <FoodGrid items={items} onPick={setOpen} />
      {open && <FoodSheet food={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function FavScreen({ favs, onChange, onGoDex }: { favs: FavItem[]; onChange: () => void; onGoDex: () => void }) {
  const [open, setOpen] = useState<FavItem | null>(null);
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-300">
      <div>
                <p className="text-[15px] text-muted-foreground">마음에 든 수라를 모아 두었사옵니다</p>
      </div>
      {favs.length ? (
        <FoodGrid items={favs} onPick={setOpen} />
      ) : (
        <Empty title="아직 담은 수라가 없사옵니다" sub="결과 화면이나 음식 사주풀이에서 ☆ 를 눌러 담아 보시오." action={<Button onClick={onGoDex} className="h-12 px-6 rounded-full">음식 사주풀이 보기</Button>} />
      )}
      {open && <FoodSheet food={open} onClose={() => setOpen(null)} onFavChange={onChange} />}
    </div>
  );
}

export function HistoryScreen({ items, onClear, onStart }: { items: HistoryItem[]; onClear: () => void; onStart: () => void }) {
  const [open, setOpen] = useState<FavItem | null>(null);
  const fmt = (iso: string) => {
    const d = new Date(iso);
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-300">
      <div className="flex items-end justify-between">
        <div>
                    <p className="text-[15px] text-muted-foreground">그간 점지받은 수라이옵니다</p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={() => { if (confirm("추천 기록을 모두 지우시겠사옵니까?")) onClear(); }} className="text-[13px] text-muted-foreground underline underline-offset-2 py-2">
            기록 지우기
          </button>
        )}
      </div>
      {items.length ? (
        <ul className="space-y-2">
          {items.map((h, i) => (
            <li key={h.at + i}>
              <button type="button" onClick={() => setOpen({ food: h.food, image: h.image, ohang: h.ohang })} className="w-full flex items-center gap-3 rounded-2xl bg-card p-2.5 text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h.image} alt="" loading="lazy" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] text-muted-foreground">{fmt(h.at)} · {h.name} 나리</p>
                  <p className="font-serif text-lg text-foreground truncate">{h.food}</p>
                </div>
                <OhangTag k={h.ohang} small />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="아직 기록이 없사옵니다" sub="오늘의 메뉴를 점지받으면 여기에 차곡차곡 쌓이옵니다." action={<Button onClick={onStart} className="h-12 px-6 rounded-full">오늘의 메뉴 보러가기</Button>} />
      )}
      {open && <FoodSheet food={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function MyScreen({
  profile,
  onEdit,
  onDelete,
  voiceOn,
  onToggleVoice,
  version,
}: {
  profile: Profile | null;
  onEdit: () => void;
  onDelete: () => void;
  voiceOn: boolean;
  onToggleVoice: () => void;
  version: string;
}) {
  const hourText = (h: number | null) => (h === null ? "모름" : `${String(h).padStart(2, "0")}시`);
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-300">
      {profile ? (
        <section className="rounded-3xl bg-card p-5">
          <p className="text-[13px] text-accent font-bold">저장된 내 정보</p>
          <p className="font-serif text-2xl text-foreground mt-1">{profile.name} 나리</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 mt-3 text-[15px]">
            <dt className="text-muted-foreground">성별</dt><dd>{profile.gender === "male" ? "남" : "여"}</dd>
            <dt className="text-muted-foreground">생년월일</dt>
            <dd>{profile.calendar === "lunar" ? "음력" : "양력"} {profile.year}.{profile.month}.{profile.day}{profile.leapMonth ? " (윤달)" : ""}</dd>
            <dt className="text-muted-foreground">태어난 시</dt><dd>{hourText(profile.hour)}</dd>
          </dl>
          <p className="text-[13px] text-muted-foreground mt-3 break-keep">저장해 두면 메뉴·사주를 볼 때 다시 입력하지 않사옵니다. 이 휴대폰에만 남사옵니다.</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <Button variant="outline" onClick={() => { if (confirm("저장된 내 정보를 지우시겠사옵니까?")) onDelete(); }} className="h-12 rounded-full text-[15px] bg-background">정보 지우기</Button>
            <Button onClick={onEdit} className="h-12 rounded-full text-[15px] font-bold">정보 고치기</Button>
          </div>
        </section>
      ) : (
        <Empty title="저장된 정보가 없사옵니다" sub="한 번 넣어 두면 다음부터는 바로 점지받을 수 있사옵니다." action={<Button onClick={onEdit} className="h-12 px-6 rounded-full">내 정보 넣기</Button>} />
      )}

      <AvoidSection />

      <section className="rounded-3xl bg-card divide-y divide-border">
        <button type="button" onClick={onToggleVoice} aria-pressed={voiceOn} className="w-full flex items-center justify-between px-5 py-4 text-left">
          <span className="text-[15px] text-foreground">오날 목소리</span>
          <span className={`text-sm font-bold ${voiceOn ? "text-accent" : "text-muted-foreground"}`}>{voiceOn ? "켬" : "끔"}</span>
        </button>
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-[15px] text-foreground">버전</span>
          <span className="text-sm text-muted-foreground">v{version}</span>
        </div>
      </section>
    </div>
  );
}

/** 마이 — 못 먹는 음식. 고르면 바로 기기에 저장되고, 다음 추천부터 빠진다 */
function AvoidSection() {
  const [a, setA] = useState<Avoid>({ cats: [], words: [] });
  const [text, setText] = useState("");
  useEffect(() => { const v = loadAvoid(); setA(v); setText(v.words.join(", ")); }, []);
  const update = (f: (prev: Avoid) => Avoid) => setA((prev) => { const next = f(prev); saveAvoid(next); return next; });
  const toggle = (k: string) => update((p) => ({ ...p, cats: p.cats.includes(k) ? p.cats.filter((c) => c !== k) : [...p.cats, k] }));
  return (
    <section className="rounded-3xl bg-card p-5">
      <p className="text-[13px] text-accent font-bold">못 먹는 음식</p>
      <p className="text-[13px] text-muted-foreground mt-1 break-keep">고른 것은 메뉴·디저트 추천에서 빼 드리옵니다.</p>
      <div className="flex flex-wrap gap-1.5 mt-3">
        {AVOID_CATS.map((c) => {
          const on = a.cats.includes(c.key);
          return (
            <button key={c.key} type="button" aria-pressed={on} onClick={() => toggle(c.key)} className={`rounded-full border px-3 py-1.5 text-[13px] font-bold transition-colors ${on ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border"}`}>
              {c.label}
            </button>
          );
        })}
      </div>
      <label className="block mt-3 text-[13px] text-muted-foreground" htmlFor="avoid-words">그 밖에 (쉼표로 나눠 적기, 예: 오이, 가지)</label>
      <input
        id="avoid-words"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => update((p) => ({ ...p, words: text.split(/[,，、]/).map((w) => w.trim()).filter(Boolean) }))}
        className="mt-1 w-full h-11 rounded-xl border border-border bg-background px-3 text-[15px]"
        placeholder="음식 이름에 이 말이 들어가면 빼옵니다"
      />
      <p className="text-[12px] text-muted-foreground mt-2 break-keep">음식 이름으로만 거르옵니다. 국물·소스에 숨은 재료까지는 모르니, 알레르기가 심하시면 드시기 전에 꼭 확인하시옵소서.</p>
    </section>
  );
}
