"use client";

// 의견·오류 보내기 — /api/feedback 이 구글 시트에 한 줄로 쌓는다
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function FeedbackScreen({ version }: { version: string }) {
  const [kind, setKind] = useState<"idea" | "bug">("idea");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState(""); // 봇 막기용 숨은 칸
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const send = async () => {
    if (message.trim().length < 2) { setError("내용을 적어 주시오."); setState("error"); return; }
    setState("sending");
    try {
      const r = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, message, contact, website, version, device: navigator.userAgent, screen: `${window.innerWidth}x${window.innerHeight}` }),
      });
      const j = await r.json();
      if (!j.success) throw new Error(j.error);
      setState("done");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "보내지 못했사옵니다.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <section className="w-full rounded-3xl bg-card p-8 text-center animate-in fade-in duration-300">
        <p className="font-serif text-xl text-foreground">고맙사옵니다!</p>
        <p className="mt-2 text-[14px] text-muted-foreground break-keep">보내 주신 말씀은 수라간에서 꼼꼼히 읽고 고치겠사옵니다.</p>
        <Button variant="outline" onClick={() => { setMessage(""); setState("idle"); }} className="mt-5 h-11 rounded-full bg-background px-6">하나 더 보내기</Button>
      </section>
    );
  }

  return (
    <section className="w-full rounded-3xl bg-card p-5 space-y-4 animate-in fade-in duration-300">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-secondary" role="radiogroup" aria-label="종류">
        {([["idea", "의견·바라는 점"], ["bug", "오류 알리기"]] as const).map(([k, label]) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
            className={`h-10 rounded-xl text-sm font-bold transition-colors ${kind === k ? "bg-primary text-primary-foreground" : "text-foreground"}`}>
            {label}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="text-[14px] font-bold text-foreground">{kind === "bug" ? "어떤 화면에서 무엇이 잘못됐나요?" : "어떤 점이 좋았고, 무엇이 바뀌면 좋을까요?"}</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          rows={6}
          placeholder={kind === "bug" ? "예) 오늘의 학식에서 사진을 올리면 계속 읽는 중으로 멈춰요" : "예) 야식 메뉴도 추천해 주면 좋겠어요"}
          className="mt-2 w-full rounded-xl bg-input border border-border p-3 text-[15px] leading-relaxed outline-none resize-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <span className="block text-right text-[12px] text-muted-foreground">{message.length}/1000</span>
      </label>

      <label className="block">
        <span className="text-[14px] font-bold text-foreground">답장 받을 곳 <span className="font-normal text-muted-foreground">(선택)</span></span>
        <input value={contact} onChange={(e) => setContact(e.target.value)} maxLength={100} placeholder="이메일이나 인스타 아이디"
          className="mt-2 w-full h-12 rounded-xl bg-input border border-border px-3 text-[15px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
      </label>
      <input aria-hidden tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />

      <p className="text-[12px] text-muted-foreground break-keep">고치는 데 쓰려고 앱 버전·기기 종류·화면 크기를 함께 보내옵니다. 이름이나 생년월일은 보내지 않사옵니다.</p>
      {state === "error" && <p role="alert" className="text-sm text-destructive break-keep">{error}</p>}
      <Button onClick={send} disabled={state === "sending"} className="w-full h-12 rounded-full text-[15px] font-bold">
        {state === "sending" ? "보내는 중…" : "보내기"}
      </Button>
    </section>
  );
}
