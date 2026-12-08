"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { openDeliveryApp, openKakaoMapPlace, openKakaoMapRoute, openKakaoMapSearch, openNaverMapPlace, openNaverMapSearch } from "@/lib/deeplinks";
import type { Place } from "@/app/api/places/route";

const PlacesMap = dynamic(() => import("./PlacesMap"), { ssr: false, loading: () => <div className="h-56 rounded-xl bg-muted animate-pulse" /> });

type Loc = { lat: number; lon: number };
type PlacesRes = { success: boolean; configured?: boolean; places?: Place[] };

// 같은 음식·위치는 한 번만 묻는다 — 위쪽 '가까운 3곳' 카드와 아래 지도가 같은 결과를 나눠 쓴다
const cache = new Map<string, Promise<PlacesRes>>();
function loadPlaces(food: string, loc: Loc): Promise<PlacesRes> {
  const url = `/api/places?q=${encodeURIComponent(food)}&lat=${loc.lat}&lon=${loc.lon}`;
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => r.json()).catch((e) => { cache.delete(url); throw e; }));
  return cache.get(url)!;
}

/** 결과 카드 바로 아래 — 가까운 집 3곳만 짧게. 누르면 카카오맵, '지도로 보기'는 아래 전체 목록으로 */
export function NearbyTop3({ food, location, onRequestLocation }: { food: string; location: Loc | null; onRequestLocation: () => void }) {
  const [res, setRes] = useState<{ key: string; places: Place[] | null } | null>(null);
  const key = location ? `${food}|${location.lat}|${location.lon}` : "";
  useEffect(() => {
    if (!location) return;
    let alive = true;
    loadPlaces(food, location)
      .then((j) => alive && setRes({ key, places: j.success && j.configured !== false ? (j.places ?? []) : null }))
      .catch(() => alive && setRes({ key, places: null }));
    return () => { alive = false; };
  }, [food, location, key]);

  if (!location) {
    return (
      <button type="button" onClick={onRequestLocation} className="mt-3 w-full rounded-2xl bg-card border border-border px-4 py-3 text-left text-[14px] font-bold text-foreground hover:border-primary/40 transition-colors">
        📍 내 주변 {food} 집 바로 찾기 <span className="float-right text-accent">›</span>
      </button>
    );
  }
  const places = res?.key === key ? res.places : undefined;
  if (places === null) return null; // 검색 실패·키 없음 — 아래 큰 칸이 앱 버튼을 보여 준다
  return (
    <section className="mt-3 rounded-2xl bg-card border border-border p-3.5">
      <div className="flex items-baseline justify-between mb-1.5">
        <h3 className="font-serif font-bold text-foreground text-[15px]">가까운 {food} 집</h3>
        <button type="button" onClick={() => document.getElementById("nearby-full")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="text-[13px] text-accent font-bold">지도로 보기 ↓</button>
      </div>
      {places === undefined && <div className="h-[88px] rounded-xl bg-muted animate-pulse" />}
      {places?.length === 0 && <p className="text-[13px] text-muted-foreground py-1">2km 안에는 {food} 집이 보이지 않사옵니다. 아래 배달 앱으로 찾아보시오.</p>}
      {!!places?.length && (
        <ul className="divide-y divide-border">
          {places.slice(0, 3).map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => openKakaoMapPlace(p.url)} className="w-full flex items-center justify-between gap-2 py-2 text-left">
                <span className="min-w-0 truncate text-[14px] font-medium text-foreground">{p.name}</span>
                <span className="text-[13px] text-accent font-bold whitespace-nowrap">{p.distance >= 1000 ? `${(p.distance / 1000).toFixed(1)}km` : `${p.distance}m`} ›</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function NearbyPlaces({ food, location, onRequestLocation }: { food: string; location: Loc | null; onRequestLocation: () => void }) {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [configured, setConfigured] = useState(true);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!location) { setState("idle"); return; }
    let alive = true;
    setState("loading");
    loadPlaces(food, location)
      .then((j) => {
        if (!alive) return;
        if (!j.success) { setState("error"); return; }
        setConfigured(j.configured !== false);
        setPlaces(j.places || []);
        setSelected(j.places?.[0]?.id ?? null);
        setState("ready");
      })
      .catch(() => alive && setState("error"));
    return () => { alive = false; };
  }, [food, location]);

  const showToast = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(""), 2200); };
  const delivery = async (app: "baemin" | "coupangeats") => {
    showToast(`'${food}' 복사됨 — 앱에서 붙여넣어 검색하시오`);
    await openDeliveryApp(app, food);
  };

  return (
    <section id="nearby-full" className="mt-4 rounded-3xl bg-card p-4 space-y-3 scroll-mt-4">
      <div className="flex items-baseline justify-between">
        <h3 className="font-serif font-bold text-foreground">주변 {food} 집</h3>
        {location && state === "ready" && configured && (
          <span className="text-[13px] text-muted-foreground">반경 2km</span>
        )}
      </div>

      {!location && (
        <div className="text-center space-y-2 py-2">
          <p className="text-sm text-muted-foreground break-keep">위치를 허락하시면 근처 {food} 집을 찾아 드리리다</p>
          <Button onClick={onRequestLocation} className="h-11 px-5 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90">내 주변 식당 찾기</Button>
        </div>
      )}

      {location && state === "loading" && <div className="h-56 rounded-xl bg-muted animate-pulse" />}
      {location && state === "error" && <p className="text-sm text-destructive text-center py-2">식당 검색에 실패했나이다. 아래 앱에서 직접 찾아보시오.</p>}

      {location && state === "ready" && configured && places.length > 0 && (
        <>
          <PlacesMap center={location} places={places} selected={selected} onSelect={setSelected} />
          <ul className="divide-y divide-border">
            {places.map((p) => (
              <li key={p.id} className={`py-2.5 ${selected === p.id ? "bg-background -mx-2 px-2 rounded-xl" : ""}`} onClick={() => setSelected(p.id)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{p.name} <span className="text-xs text-muted-foreground font-normal">{p.category}</span>{p.match === "cuisine" && <span className="ml-1 text-[10px] text-muted-foreground border border-border rounded px-1 align-middle">메뉴 확인</span>}</p>
                    <p className="text-[13px] text-muted-foreground truncate">{p.address}</p>
                  </div>
                  <span className="text-[13px] text-accent font-bold whitespace-nowrap">{p.distance >= 1000 ? `${(p.distance / 1000).toFixed(1)}km` : `${p.distance}m`}</span>
                </div>
                {selected === p.id && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <button className="text-[13px] px-3 py-2 rounded-lg bg-[#FEE500] text-[#191919] font-medium" onClick={(e) => { e.stopPropagation(); openKakaoMapPlace(p.url); }}>카카오맵</button>
                    <button className="text-[13px] px-3 py-2 rounded-lg bg-[#03C75A] text-white font-medium" onClick={(e) => { e.stopPropagation(); openNaverMapPlace(p.name, p.lat, p.lon); }}>네이버지도</button>
                    <button className="text-[13px] px-3 py-2 rounded-lg border border-border font-medium" onClick={(e) => { e.stopPropagation(); openKakaoMapRoute(p.name, p.lat, p.lon); }}>길찾기</button>
                    {p.phone && <a className="text-[13px] px-3 py-2 rounded-lg border border-border font-medium" href={`tel:${p.phone}`} onClick={(e) => e.stopPropagation()}>전화</a>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {location && state === "ready" && configured && places.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-2">2km 안에 {food} 집이 없사옵니다. 아래 앱에서 더 넓게 찾아보시오.</p>
      )}

      {/* 앱 호출 — 항상 노출 (키가 없거나 검색 실패해도 동작) */}
      <div className="pt-1">
        <p className="text-sm font-bold text-foreground mb-2">앱에서 {food} 찾기</p>
        <div className="grid grid-cols-2 gap-2">
          {([
            ["#FEE500", "카카오맵", () => openKakaoMapSearch(food)],
            ["#03C75A", "네이버지도", () => openNaverMapSearch(food)],
            ["#2AC1BC", "배달의민족", () => delivery("baemin")],
            ["#0074E9", "쿠팡이츠", () => delivery("coupangeats")],
          ] as [string, string, () => void][]).map(([color, label, fn]) => (
            <button key={label} className="h-11 rounded-xl bg-background border border-border text-sm font-medium flex items-center justify-center gap-2" onClick={fn}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>

      {toast && <div className="fixed left-1/2 bottom-24 -translate-x-1/2 bg-foreground text-background text-[13px] px-4 py-2.5 rounded-full shadow-lg z-50">{toast}</div>}
    </section>
  );
}
