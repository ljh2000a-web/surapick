"use client";

// 로딩 화면 광고 배너 (320×100) — 애드센스 > 직접 넣은 배너 > 빈 자리 안내 순
import { useEffect, useState } from "react";
import Script from "next/script";
import { ADSENSE, HOUSE_ADS } from "@/lib/ads";

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-[320px] mx-auto">
      <p className="text-left text-[11px] text-muted-foreground mb-1">광고</p>
      <div className="relative w-full h-[100px] rounded-xl overflow-hidden bg-input border border-border">{children}</div>
    </div>
  );
}

export default function AdBanner() {
  const useAdsense = !!(ADSENSE.client && ADSENSE.slot);
  const [house] = useState(() => (HOUSE_ADS.length ? HOUSE_ADS[Math.floor(Math.random() * HOUSE_ADS.length)] : null));

  useEffect(() => {
    if (!useAdsense) return;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* 광고 차단기 등 — 빈 칸으로 둔다 */ }
  }, [useAdsense]);

  if (useAdsense) {
    return (
      <Frame>
        <Script id="adsbygoogle-js" async strategy="afterInteractive" crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE.client}`} />
        <ins className="adsbygoogle" style={{ display: "inline-block", width: "100%", height: 100 }} data-ad-client={ADSENSE.client} data-ad-slot={ADSENSE.slot} />
      </Frame>
    );
  }

  if (house) {
    return (
      <Frame>
        <a href={house.href} target="_blank" rel="noopener noreferrer sponsored" className="block w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={house.image} alt={house.alt} className="w-full h-full object-cover" />
        </a>
      </Frame>
    );
  }

  return (
    <Frame>
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-4">
        <p className="font-serif text-foreground">이 자리에 광고를 실을 수 있사옵니다</p>
        <a href="mailto:ljh3000a@naver.com" className="text-xs text-muted-foreground mt-1 underline underline-offset-2">광고 문의 · ljh3000a@naver.com</a>
      </div>
    </Frame>
  );
}
