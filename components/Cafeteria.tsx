"use client";

// 오늘의 학식 — 식단 링크(기억해 둠)나 사진으로 오늘 아침·점심·저녁 메뉴를 보여 준다
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Link2, RotateCw, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEAL_LABEL, slotAt, type CafeteriaResult, type MealSlot } from "@/lib/cafeteria";

const URL_KEY = "surapick.cafeteria.url";
const SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner"];
const WEEKDAY = "일월화수목금토";

function today() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, weekday: WEEKDAY[d.getDay()], label: `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAY[d.getDay()]})`, hour: d.getHours() };
}

/** 사진을 긴 변 1600px JPEG 로 줄여 data URL 로 (서버 요청 한도 안으로) */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

export default function CafeteriaScreen() {
  const t = today();
  const [url, setUrl] = useState("");
  const [input, setInput] = useState("");
  const [editing, setEditing] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<CafeteriaResult | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [error, setError] = useState("");
  const [slot, setSlot] = useState<MealSlot>(slotAt(t.hour));
  const fileRef = useRef<HTMLInputElement>(null);

  const run = useCallback(async (payload: { url?: string; image?: string }) => {
    setState("loading");
    setError("");
    try {
      const r = await fetch("/api/cafeteria", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, date: t.date, weekday: t.weekday }) });
      const j = await r.json();
      if (!j.success) throw new Error(j.error || "식단을 읽지 못했사옵니다.");
      setResult(j);
      setFromPhoto(!!payload.image);
      setState("done");
      // 지금 끼니 메뉴가 없으면 있는 끼니로
      const meals = (j as CafeteriaResult).day?.meals ?? {};
      if (!meals[slotAt(t.hour)]) setSlot(SLOTS.find((s) => meals[s]) ?? slotAt(t.hour));
    } catch (e) {
      setError(e instanceof Error ? e.message : "식단을 읽지 못했사옵니다.");
      setState("error");
    }
  }, [t.date, t.weekday, t.hour]);

  useEffect(() => {
    let saved = "";
    try { saved = localStorage.getItem(URL_KEY) ?? ""; } catch { /* 저장소 차단 */ }
    setUrl(saved);
    setInput(saved);
    if (saved) run({ url: saved });
    else setEditing(true);
  }, [run]);

  const submitUrl = () => {
    const v = input.trim();
    if (!/^https?:\/\//i.test(v)) { setError("http:// 또는 https:// 로 시작하는 링크를 넣어 주시오."); setState("error"); return; }
    try { localStorage.setItem(URL_KEY, v); } catch { /* 무시 */ }
    setUrl(v);
    setEditing(false);
    run({ url: v });
  };
  const onPhoto = async (f: File | undefined) => {
    if (!f) return;
    try { run({ image: await shrink(f) }); } catch { setError("사진을 열지 못했사옵니다."); setState("error"); }
  };

  const meals = result?.day?.meals ?? {};
  const items = meals[slot];

  return (
    <div className="w-full space-y-4 animate-in fade-in duration-300">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-accent">{t.label}</p>
          <h2 className="font-serif text-xl text-foreground mt-0.5 break-keep">{result?.place || "오늘의 학식"}</h2>
        </div>
        {url && !editing && (
          <button type="button" onClick={() => run({ url })} className="flex-shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-border bg-input px-3 py-1.5 text-[13px] font-bold">
            <RotateCw className="size-3.5" aria-hidden /> 다시 읽기
          </button>
        )}
      </div>

      {/* 링크 넣기 */}
      {editing ? (
        <section className="rounded-3xl bg-card p-5 space-y-3">
          <p className="font-bold text-foreground">학교·회사 식단 페이지 링크</p>
          <p className="text-[13px] text-muted-foreground break-keep">한 번 넣어 두면 다음부터는 열자마자 오늘 메뉴를 보여 드리옵니다.</p>
          <input
            type="url"
            inputMode="url"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://… 식단 페이지 주소"
            aria-label="식단 페이지 링크"
            className="w-full h-12 rounded-xl bg-input border border-border px-3 text-[15px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={submitUrl} className="h-12 rounded-full text-[15px] font-bold"><Link2 className="size-4" aria-hidden /> 링크로 보기</Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()} className="h-12 rounded-full text-[15px] bg-background"><Camera className="size-4" aria-hidden /> 사진으로 보기</Button>
          </div>
          {url && <button type="button" onClick={() => { setEditing(false); setInput(url); }} className="w-full text-center text-sm text-muted-foreground py-1">취소</button>}
        </section>
      ) : (
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-input h-10 text-[13px] font-bold"><Link2 className="size-4" aria-hidden /> 링크 바꾸기</button>
          <button type="button" onClick={() => fileRef.current?.click()} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-input h-10 text-[13px] font-bold"><Camera className="size-4" aria-hidden /> 사진으로 보기</button>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />

      {state === "loading" && (
        <div className="rounded-3xl bg-card p-8 text-center">
          <div className="mx-auto size-8 rounded-full border-2 border-accent border-t-transparent animate-spin" aria-hidden />
          <p className="text-sm text-muted-foreground mt-3">오날이 식단표를 읽고 있사옵니다…</p>
        </div>
      )}
      {state === "error" && <p role="alert" className="rounded-2xl bg-card p-4 text-sm text-destructive break-keep">{error}</p>}

      {state === "done" && result && (
        result.day ? (
          <section className="rounded-3xl bg-card p-5">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-secondary" role="tablist" aria-label="끼니">
              {SLOTS.map((s) => (
                <button key={s} type="button" role="tab" aria-selected={slot === s} onClick={() => setSlot(s)}
                  className={`h-10 rounded-xl text-sm font-bold transition-colors ${slot === s ? "bg-primary text-primary-foreground" : meals[s] ? "text-foreground" : "text-muted-foreground/60"}`}>
                  {MEAL_LABEL[s]}
                </button>
              ))}
            </div>
            {items ? (
              <ul className="mt-4 divide-y divide-border">
                {items.map((it, i) => (
                  <li key={i} className={`py-2.5 text-[16px] ${i === 0 ? "font-bold" : ""} text-foreground`}>{it}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 mb-2 text-center text-[15px] text-muted-foreground">오늘 {MEAL_LABEL[slot]}은 운영하지 않사옵니다</p>
            )}
            {(() => { const ns = (result.day.notes ?? []).filter((n) => !n.slot || n.slot === slot); return ns.length ? <p className="mt-3 text-[13px] text-muted-foreground break-keep">※ {ns.map((n) => n.text).join(" · ")}</p> : null; })()}
          </section>
        ) : (
          <p className="rounded-2xl bg-card p-5 text-[15px] text-foreground break-keep">
            {fromPhoto ? "사진에서" : "이 페이지에서"} 오늘({t.label}) 식단을 찾지 못했사옵니다. 이번 주 식단이 보이는 화면을 캡처해 사진으로 올려 보시오.
          </p>
        )
      )}

      {state === "done" && result && (
        <p className="text-[12px] text-muted-foreground text-center break-keep">
          {result.source === "school" ? "학교 식단 페이지에서 바로 읽었사옵니다" : "AI가 읽은 결과라 틀릴 수 있사옵니다"}
          {!fromPhoto && url && (
            <> · <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2">원문 보기 <ExternalLink className="size-3" aria-hidden /></a></>
          )}
        </p>
      )}
    </div>
  );
}
