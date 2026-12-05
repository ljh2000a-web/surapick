"use client";

// 오늘의 학식 — 학교 검색(나이스 초·중·고 + 누군가 등록한 식단 링크)·식단 링크·사진으로 오늘 아침·점심·저녁 메뉴를 보여 준다
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Link2, RotateCw, ExternalLink, Search, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEAL_LABEL, slotAt, type CafeteriaResult, type MealSlot } from "@/lib/cafeteria";

const URL_KEY = "surapick.cafeteria.url";
const SCHOOL_KEY = "surapick.cafeteria.school"; // { id, name } — 검색해서 고른 학교·회사
const KIND_KEY = "surapick.cafeteria.kind"; // 찾기 탭: school | company

type Hit = { id: string; name: string; sub: string };
type Kind = "school" | "company";
type Payload = { school?: string; url?: string; name?: string; kind?: Kind; image?: string };
const KIND_TEXT: Record<Kind, { tab: string; title: string; search: string; none: string; namePh: string }> = {
  school: { tab: "학교", title: "우리 학교 찾기", search: "학교 이름 (예: 한국전통, 공주고)", none: "초·중·고는 나이스 급식 정보로, 대학은 누군가 등록한 식단 링크로 바로 보여 드리옵니다.", namePh: "학교·식당 이름 (다른 분이 검색할 이름)" },
  company: { tab: "회사", title: "우리 회사 찾기", search: "회사·건물 이름", none: "누군가 등록한 구내식당 식단 링크로 바로 보여 드리옵니다.", namePh: "회사·식당 이름 (다른 분이 검색할 이름)" },
};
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
  const [nameInput, setNameInput] = useState("");
  const [school, setSchool] = useState<{ id: string; name: string } | null>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [showLink, setShowLink] = useState(false);
  const [kind, setKind] = useState<Kind>("school");
  const [editing, setEditing] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<CafeteriaResult | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [error, setError] = useState("");
  const [slot, setSlot] = useState<MealSlot>(slotAt(t.hour));
  const fileRef = useRef<HTMLInputElement>(null);

  const run = useCallback(async (payload: Payload) => {
    setState("loading");
    setError("");
    try {
      const r = await fetch("/api/cafeteria", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, date: t.date, weekday: t.weekday }) });
      const j = await r.json();
      if (!j.success) throw new Error(j.error || "식단을 읽지 못했사옵니다.");
      setResult(j);
      setFromPhoto(!!payload.image);
      // 내 링크가 공용 목록에 올라갔으면 다음부터는 그 학교로
      if ((j as CafeteriaResult).registered) {
        const r = (j as CafeteriaResult).registered!;
        setSchool(r);
        try { localStorage.setItem(SCHOOL_KEY, JSON.stringify(r)); } catch { /* 무시 */ }
      }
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
    let sc: { id: string; name: string } | null = null;
    try {
      saved = localStorage.getItem(URL_KEY) ?? "";
      const raw = localStorage.getItem(SCHOOL_KEY);
      if (raw) { const o = JSON.parse(raw); if (typeof o?.id === "string" && typeof o?.name === "string") sc = o; }
      if (localStorage.getItem(KIND_KEY) === "company") setKind("company");
    } catch { /* 저장소 차단 */ }
    setUrl(saved);
    setInput(saved);
    setSchool(sc);
    if (sc) run({ school: sc.id });
    else if (saved) run({ url: saved });
    else setEditing(true);
  }, [run]);

  // 학교 검색 (입력 멈추고 0.3초 뒤)
  useEffect(() => {
    const v = q.trim();
    if (v.length < 2) { setHits(null); return; }
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/cafeteria/schools?q=${encodeURIComponent(v)}&kind=${kind}`, { signal: ctl.signal });
        const j = await r.json();
        setHits(j.success ? j.schools : []);
      } catch { /* 취소·실패 */ }
    }, 300);
    return () => { clearTimeout(id); ctl.abort(); };
  }, [q, kind]);

  const changeKind = (k: Kind) => {
    setKind(k);
    setHits(null);
    setShowLink(false);
    try { localStorage.setItem(KIND_KEY, k); } catch { /* 무시 */ }
  };

  const pick = (h: Hit) => {
    const sc = { id: h.id, name: h.name };
    try { localStorage.setItem(SCHOOL_KEY, JSON.stringify(sc)); } catch { /* 무시 */ }
    setSchool(sc);
    setEditing(false);
    setQ("");
    setHits(null);
    run({ school: h.id });
  };

  const submitUrl = () => {
    const v = input.trim();
    if (!/^https?:\/\//i.test(v)) { setError("http:// 또는 https:// 로 시작하는 링크를 넣어 주시오."); setState("error"); return; }
    try { localStorage.setItem(URL_KEY, v); localStorage.removeItem(SCHOOL_KEY); } catch { /* 무시 */ }
    setUrl(v);
    setSchool(null);
    setEditing(false);
    run({ url: v, name: nameInput.trim() || undefined, kind });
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
          <h2 className="font-serif text-xl text-foreground mt-0.5 break-keep">{school?.name || result?.place || "오늘의 학식"}</h2>
        </div>
        {(school || url) && !editing && (
          <button type="button" onClick={() => run(school ? { school: school.id } : { url })} className="flex-shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full border border-border bg-input px-3 py-1.5 text-[13px] font-bold">
            <RotateCw className="size-3.5" aria-hidden /> 다시 읽기
          </button>
        )}
      </div>

      {/* 학교 찾기 · 링크 등록 */}
      {editing ? (
        <section className="rounded-3xl bg-card p-5 space-y-3">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-secondary" role="tablist" aria-label="학교·회사">
            {(["school", "company"] as Kind[]).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => changeKind(k)}
                className={`h-10 rounded-xl text-sm font-bold transition-colors ${kind === k ? "bg-primary text-primary-foreground" : "text-foreground"}`}>
                {KIND_TEXT[k].tab}
              </button>
            ))}
          </div>
          <p className="font-bold text-foreground pt-1">{KIND_TEXT[kind].title}</p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={KIND_TEXT[kind].search}
              aria-label={`${KIND_TEXT[kind].tab} 이름 검색`}
              className="w-full h-12 rounded-xl bg-input border border-border pl-9 pr-3 text-[15px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
          {hits && (
            hits.length ? (
              <ul className="max-h-72 overflow-y-auto rounded-2xl border border-border divide-y divide-border bg-background">
                {hits.map((h) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => pick(h)} className="w-full flex items-center gap-2.5 px-3.5 py-3 text-left">
                      <School className="size-4 flex-shrink-0 text-accent" aria-hidden />
                      <span className="min-w-0">
                        <span className="block text-[15px] font-bold text-foreground truncate">{h.name}</span>
                        <span className="block text-[12px] text-muted-foreground">{h.sub}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-muted-foreground break-keep">찾는 곳이 없사옵니다. 아래에서 식단 페이지 링크를 등록해 주시면 다른 분들도 검색해 쓰실 수 있사옵니다.</p>
            )
          )}
          <p className="text-[12px] text-muted-foreground break-keep">{KIND_TEXT[kind].none}</p>

          {showLink || !hits || !hits.length ? (
            <div className="pt-2 border-t border-dashed border-border space-y-2.5">
              <p className="font-bold text-foreground pt-1">{kind === "company" ? "구내식당 식단 링크로 등록" : "식단 페이지 링크로 등록"}</p>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={30}
                placeholder={KIND_TEXT[kind].namePh}
                aria-label={`${KIND_TEXT[kind].tab}·식당 이름`}
                className="w-full h-12 rounded-xl bg-input border border-border px-3 text-[15px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <input
                type="url"
                inputMode="url"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="https://… 식단 페이지 주소"
                aria-label="식단 페이지 링크"
                className="w-full h-12 rounded-xl bg-input border border-border px-3 text-[15px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <p className="text-[12px] text-muted-foreground break-keep">오늘 메뉴가 제대로 읽히면 이 이름으로 모두가 검색할 수 있게 올라가옵니다.</p>
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={submitUrl} className="h-12 rounded-full text-[15px] font-bold"><Link2 className="size-4" aria-hidden /> 링크로 보기</Button>
                <Button variant="outline" onClick={() => fileRef.current?.click()} className="h-12 rounded-full text-[15px] bg-background"><Camera className="size-4" aria-hidden /> 사진으로 보기</Button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setShowLink(true)} className="w-full text-center text-[13px] text-muted-foreground underline underline-offset-2 py-1">찾는 곳이 없으면 식단 링크 등록하기</button>
          )}
          {(school || url) && <button type="button" onClick={() => { setEditing(false); setInput(url); setQ(""); }} className="w-full text-center text-sm text-muted-foreground py-1">취소</button>}
        </section>
      ) : (
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-input h-10 text-[13px] font-bold"><Search className="size-4" aria-hidden /> 학교·회사 바꾸기</button>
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
            {result.source === "neis"
              ? `오늘(${t.label})은 나이스에 올라온 급식이 없사옵니다. 주말·방학·휴업일이면 급식이 없사옵니다.`
              : `${fromPhoto ? "사진에서" : "이 페이지에서"} 오늘(${t.label}) 식단을 찾지 못했사옵니다. 이번 주 식단이 보이는 화면을 캡처해 사진으로 올려 보시오.`}
          </p>
        )
      )}

      {state === "done" && result && (
        <p className="text-[12px] text-muted-foreground text-center break-keep">
          {result.source === "neis" ? "나이스(NEIS) 급식 정보이옵니다" : result.source === "school" ? "학교 식단 페이지에서 바로 읽었사옵니다" : "AI가 읽은 결과라 틀릴 수 있사옵니다"}
          {result.shared && " · 다른 분이 등록한 식단"}
          {result.registered && " · 이 학교를 모두가 검색할 수 있게 올렸사옵니다"}
          {!fromPhoto && (result.url || url) && result.source !== "neis" && (
            <> · <a href={result.url || url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2">원문 보기 <ExternalLink className="size-3" aria-hidden /></a></>
          )}
        </p>
      )}
    </div>
  );
}
