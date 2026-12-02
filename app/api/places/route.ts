// 주변 식당 검색 — 카카오 로컬 API(키워드, 음식점 FD6, 거리순). 키는 서버 환경변수에만.
// 카카오는 메뉴에 단어만 있어도 잡아 오므로(만두 → 베트남 쌀국수집) lib/places/foodSearch 사양으로
// 이름·카테고리를 다시 걸러 점수순으로 돌려준다. 키가 없으면 configured:false → 프론트는 앱 호출 버튼만.
import { searchPlaces, type Place } from "@/lib/places/search";

export type { Place };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().slice(0, 30);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  if (!q || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ success: false, error: "검색어와 위치가 필요하옵니다." }, { status: 400 });
  }

  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) {
    return Response.json({ success: true, configured: false, places: [] as Place[] });
  }

  try {
    const places = await searchPlaces(key, q, lat, lon);
    return Response.json({ success: true, configured: true, places });
  } catch (e) {
    console.error("Kakao local failed", e);
    return Response.json({ success: false, configured: true, error: "식당 검색에 실패했나이다." }, { status: 502 });
  }
}
