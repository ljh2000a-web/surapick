// 지도/배달 앱 호출. 카카오맵은 공식 URL(map.kakao.com/link/*)이 앱·웹을 알아서 가른다.
// 네이버지도·배민·쿠팡이츠는 스킴 시도 → 미설치 시 스토어/웹으로 폴백.
export type AppKey = "kakaomap" | "navermap" | "baemin" | "coupangeats";

const IOS_STORE: Record<AppKey, string> = {
  kakaomap: "https://apps.apple.com/kr/app/id304608425",
  navermap: "https://apps.apple.com/kr/app/id311867728",
  baemin: "https://apps.apple.com/kr/app/id378084485",
  coupangeats: "https://apps.apple.com/kr/app/id1445504255",
};
const ANDROID_PKG: Record<AppKey, string> = {
  kakaomap: "net.daum.android.map",
  navermap: "com.nhn.android.nmap",
  baemin: "com.sampleapp",
  coupangeats: "com.coupang.mobile.eats",
};
const WEB_FALLBACK: Record<AppKey, (q: string) => string> = {
  kakaomap: (q) => `https://map.kakao.com/link/search/${encodeURIComponent(q)}`,
  navermap: (q) => `https://map.naver.com/p/search/${encodeURIComponent(q)}`,
  baemin: () => "https://www.baemin.com/",
  coupangeats: () => "https://www.coupangeats.com/",
};

function ua() {
  if (typeof navigator === "undefined") return { ios: false, android: false };
  const s = navigator.userAgent;
  return { ios: /iPhone|iPad|iPod/i.test(s), android: /Android/i.test(s) };
}

/** 스킴으로 앱을 열고, 1.6초 안에 화면이 안 바뀌면 폴백 URL 로. */
function openScheme(scheme: string, fallback: string) {
  const start = Date.now();
  const timer = window.setTimeout(() => {
    if (document.visibilityState === "visible" && Date.now() - start < 2500) window.location.href = fallback;
  }, 1600);
  const clear = () => window.clearTimeout(timer);
  document.addEventListener("visibilitychange", clear, { once: true });
  window.addEventListener("pagehide", clear, { once: true });
  window.location.href = scheme;
}

function openAndroidIntent(scheme: string, app: AppKey, fallback: string) {
  const s = scheme.replace(/^[a-z]+:\/\//, "");
  const schemeName = scheme.split("://")[0];
  window.location.href = `intent://${s}#Intent;scheme=${schemeName};package=${ANDROID_PKG[app]};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

/** 카카오맵 — 키워드 검색 (앱 설치 시 앱, 아니면 웹) */
export function openKakaoMapSearch(q: string) {
  window.open(WEB_FALLBACK.kakaomap(q), "_blank", "noopener");
}
/** 카카오맵 — 특정 장소 */
export function openKakaoMapPlace(placeUrl: string) {
  window.open(placeUrl, "_blank", "noopener");
}
/** 카카오맵 — 길찾기 */
export function openKakaoMapRoute(name: string, lat: number, lon: number) {
  window.open(`https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lon}`, "_blank", "noopener");
}

/** 네이버지도 — 검색 */
export function openNaverMapSearch(q: string) {
  const { ios, android } = ua();
  const fallback = WEB_FALLBACK.navermap(q);
  const scheme = `nmap://search?query=${encodeURIComponent(q)}&appname=${encodeURIComponent(window.location.hostname)}`;
  if (android) return openAndroidIntent(scheme, "navermap", fallback);
  if (ios) return openScheme(scheme, IOS_STORE.navermap);
  window.open(fallback, "_blank", "noopener");
}
/** 네이버지도 — 특정 장소 핀 */
export function openNaverMapPlace(name: string, lat: number, lon: number) {
  const { ios, android } = ua();
  const fallback = WEB_FALLBACK.navermap(name);
  const scheme = `nmap://place?lat=${lat}&lng=${lon}&name=${encodeURIComponent(name)}&appname=${encodeURIComponent(window.location.hostname)}`;
  if (android) return openAndroidIntent(scheme, "navermap", fallback);
  if (ios) return openScheme(scheme, IOS_STORE.navermap);
  window.open(fallback, "_blank", "noopener");
}

/** 배달 앱 열기 — 검색 딥링크가 공개돼 있지 않아 앱 실행까지. 메뉴명은 호출 전 클립보드에 복사한다. */
export async function openDeliveryApp(app: "baemin" | "coupangeats", menu: string) {
  try { await navigator.clipboard.writeText(menu); } catch { /* 클립보드 거부 시 무시 */ }
  const { ios, android } = ua();
  const scheme = app === "baemin" ? "baemin://" : "coupangeats://";
  if (android) return openAndroidIntent(scheme + "open", app, `https://play.google.com/store/apps/details?id=${ANDROID_PKG[app]}`);
  if (ios) return openScheme(scheme, IOS_STORE[app]);
  window.open(WEB_FALLBACK[app](menu), "_blank", "noopener");
}
