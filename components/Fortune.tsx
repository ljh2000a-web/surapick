"use client";

// 오늘의 운세 — 고르기 화면과 결과(한 장씩 넘겨 보기)
import { useState } from "react";
import { Heart, GraduationCap, Users, Coins, HeartPulse, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { FORTUNE_KEYS, FORTUNE_META, type FortuneKey, type FortuneResult } from "@/lib/saju/fortune";

const ICON: Record<FortuneKey, typeof Heart> = { love: Heart, study: GraduationCap, relation: Users, wealth: Coins, health: HeartPulse };
// 오행 색과 겹치지 않게 팔레트 안에서 고른 운세별 색
const COLOR: Record<FortuneKey, string> = { love: "#B0423A", study: "#2F6F6D", relation: "#94661C", wealth: "#8E2D2C", health: "#4E7D4A" };

export function FortunePick({ selected, onChange }: { selected: FortuneKey[]; onChange: (keys: FortuneKey[]) => void }) {
  const toggle = (k: FortuneKey) => onChange(selected.includes(k) ? selected.filter((x) => x !== k) : FORTUNE_KEYS.filter((x) => x === k || selected.includes(x)));
  const all = selected.length === FORTUNE_KEYS.length;
  return (
    <div className="w-full pb-24 animate-in fade-in duration-300">
      <div className="text-center">
        <h2 className="font-serif text-2xl text-foreground">확인하고 싶은 운세를 고르시오</h2>
        <p className="text-sm text-muted-foreground mt-1">여러 개를 골라도 되옵니다</p>
      </div>
      <div className="grid grid-cols-6 gap-2.5 mt-6" role="group" aria-label="운세 종류">
        {FORTUNE_KEYS.map((k, i) => {
          const Icon = ICON[k];
          const on = selected.includes(k);
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(k)}
              className={`relative ${i < 2 ? "col-span-3 aspect-[1.15]" : "col-span-2 aspect-[0.85]"} rounded-3xl border-2 flex flex-col items-center justify-center gap-2 px-2 transition-colors ${on ? "bg-input" : "bg-card border-transparent"}`}
              style={on ? { borderColor: COLOR[k] } : undefined}
            >
              {on && (
                <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-white" style={{ background: COLOR[k] }}>
                  <Check className="size-4" strokeWidth={3} aria-hidden />
                </span>
              )}
              <span className="w-12 h-12 rounded-full flex items-center justify-center text-white" style={{ background: COLOR[k] }}>
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="font-bold text-foreground">{FORTUNE_META[k].label}</span>
              <span className="text-xs text-muted-foreground leading-tight break-keep">{FORTUNE_META[k].desc}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between mt-4">
        <span className="text-sm text-muted-foreground">{selected.length}개 골랐사옵니다</span>
        <button type="button" onClick={() => onChange(all ? [] : FORTUNE_KEYS)} className="text-sm font-bold text-accent py-2">
          {all ? "모두 해제" : "모두 고르기"}
        </button>
      </div>
    </div>
  );
}

function Gauge({ score, color, label }: { score: number; color: string; label: string }) {
  return (
    <div className="flex-1 grid grid-cols-5 gap-1" role="img" aria-label={`${label} ${score}/5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className="h-3 rounded-sm" style={{ background: i < score ? color : "var(--secondary)" }} />
      ))}
    </div>
  );
}

// 고른 운세를 한 장씩 — 위 탭으로 바로 가거나 아래 이전/다음으로 넘긴다
export function FortuneView({ fortunes }: { fortunes: FortuneResult[] }) {
  const [i, setI] = useState(0);
  if (!fortunes.length) return null;
  const f = fortunes[Math.min(i, fortunes.length - 1)];
  const Icon = ICON[f.key];
  const color = COLOR[f.key];
  return (
    <section className="rounded-3xl bg-card p-5" aria-label="오늘의 운세">
      {fortunes.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1 mb-4" role="tablist">
          {fortunes.map((x, n) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={n === i}
              onClick={() => setI(n)}
              className={`flex-shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors ${n === i ? "text-white" : "bg-background text-muted-foreground"}`}
              style={n === i ? { background: COLOR[x.key] } : undefined}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        <span className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center text-white" style={{ background: color }}>
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="font-serif text-2xl text-foreground leading-tight">{f.label}</h3>
          <p className="text-sm text-muted-foreground mt-0.5 break-keep">{f.summary}</p>
        </div>
      </div>

      <ul className="mt-5 space-y-4">
        {f.subs.map((s) => (
          <li key={s.label}>
            <div className="flex items-center gap-3">
              <span className="w-[72px] flex-shrink-0 font-bold text-foreground text-[15px]">{s.label}</span>
              <Gauge score={s.score} color={color} label={s.label} />
            </div>
            <p className="text-sm text-foreground/85 leading-[1.65] mt-1.5 break-keep">{s.text}</p>
          </li>
        ))}
      </ul>

      {fortunes.length > 1 && (
        <div className="flex items-center justify-between mt-5">
          <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-4 py-2 text-sm font-bold disabled:opacity-30">
            <ChevronLeft className="size-4" aria-hidden /> 이전
          </button>
          <span className="text-[13px] text-muted-foreground tabular-nums">{i + 1} / {fortunes.length}</span>
          <button type="button" disabled={i === fortunes.length - 1} onClick={() => setI(i + 1)} className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-4 py-2 text-sm font-bold disabled:opacity-30">
            다음 <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
