"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { openDeliveryApp, openKakaoMapPlace, openKakaoMapRoute, openKakaoMapSearch, openNaverMapPlace, openNaverMapSearch } from "@/lib/deeplinks";
import type { Place } from "@/app/api/places/route";

const PlacesMap = dynamic(() => import("./PlacesMap"), { ssr: false, loading: () => <div className="h-56 rounded-xl bg-muted animate-pulse" /> });

type Loc = { lat: number; lon: number };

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
    fetch(`/api/places?q=${encodeURIComponent(food)}&lat=${location.lat}&lon=${location.lon}`)
      .then((r) => r.json())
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
    <section className="mt-4 rounded-2xl border-2 border-primary/20 bg-card p-4 space-y-3">
      <div className="flex items-baseline justify-between">
        <h3 className="font-bold text-foreground">주변 {food} 집</h3>
        {location && state === "ready" && configured && (
          <span className="text-xs text-muted-foreground">반경 2km · 그 음식집 우선</span>
        )}
      </div>

      {!location && (
        <div className="text-center space-y-2 py-2">
          <p className="text-sm text-muted-foreground">위치를 허락하시면 근처 {food} 집을 찾아 드리리다</p>
          <Button variant="outline" onClick={onRequestLocation} className="h-10">내 주변 식당 찾기</Button>
        </div>
      )}

      {location && state === "loading" && <div className="h-56 rounded-xl bg-muted animate-pulse" />}
      {location && state === "error" && <p className="text-sm text-destructive text-center py-2">식당 검색에 실패했나이다. 아래 앱에서 직접 찾아보시오.</p>}

      {location && state === "ready" && configured && places.length > 0 && (
        <>
          <PlacesMap center={location} places={places} selected={selected} onSelect={setSelected} />
          <ul className="divide-y divide-border">
            {places.map((p) => (
              <li key={p.id} className={`py-2.5 ${selected === p.id ? "bg-primary/5 -mx-2 px-2 rounded-lg" : ""}`} onClick={() => setSelected(p.id)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{p.name} <span className="text-xs text-muted-foreground font-normal">{p.category}</span>{p.match === "cuisine" && <span className="ml-1 text-[10px] text-muted-foreground border border-border rounded px-1 align-middle">메뉴 확인</span>}</p>
                    <p className="text-xs text-muted-foreground truncate">{p.address}</p>
                  </div>
                  <span className="text-xs text-primary font-semibold whitespace-nowrap">{p.distance >= 1000 ? `${(p.distance / 1000).toFixed(1)}km` : `${p.distance}m`}</span>
                </div>
                {selected === p.id && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <button className="text-xs px-2.5 py-1.5 rounded-md bg-[#FEE500] text-[#191919] font-medium" onClick={(e) => { e.stopPropagation(); openKakaoMapPlace(p.url); }}>카카오맵</button>
                    <button className="text-xs px-2.5 py-1.5 rounded-md bg-[#03C75A] text-white font-medium" onClick={(e) => { e.stopPropagation(); openNaverMapPlace(p.name, p.lat, p.lon); }}>네이버지도</button>
                    <button className="text-xs px-2.5 py-1.5 rounded-md border border-border font-medium" onClick={(e) => { e.stopPropagation(); openKakaoMapRoute(p.name, p.lat, p.lon); }}>길찾기</button>
                    {p.phone && <a className="text-xs px-2.5 py-1.5 rounded-md border border-border font-medium" href={`tel:${p.phone}`} onClick={(e) => e.stopPropagation()}>전화</a>}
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
        <p className="text-xs text-muted-foreground mb-1.5">앱에서 {food} 찾기</p>
        <div className="grid grid-cols-4 gap-1.5">
          <button className="h-10 rounded-lg bg-[#FEE500] text-[#191919] text-xs font-semibold" onClick={() => openKakaoMapSearch(food)}>카카오맵</button>
          <button className="h-10 rounded-lg bg-[#03C75A] text-white text-xs font-semibold" onClick={() => openNaverMapSearch(food)}>네이버지도</button>
          <button className="h-10 rounded-lg bg-[#2AC1BC] text-white text-xs font-semibold" onClick={() => delivery("baemin")}>배민</button>
          <button className="h-10 rounded-lg bg-[#0074E9] text-white text-xs font-semibold" onClick={() => delivery("coupangeats")}>쿠팡이츠</button>
        </div>
      </div>

      {toast && <div className="fixed left-1/2 bottom-6 -translate-x-1/2 bg-foreground text-background text-xs px-3 py-2 rounded-full shadow-lg z-50">{toast}</div>}
    </section>
  );
}
