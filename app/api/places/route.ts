// 주변 식당 검색 — 카카오 로컬 API(키워드, 음식점 FD6, 거리순). 키는 서버 환경변수에만.
// 키가 없으면 configured:false 로 응답 → 프론트는 지도/배달앱 호출 버튼만 보여준다.
export interface Place {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  distance: number; // m
  lat: number;
  lon: number;
  url: string; // 카카오맵 장소 페이지
}

const RADIUS_M = 2000;
const SIZE = 8;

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

  const url = new URL("https://dapi.kakao.com/v2/local/search/keyword.json");
  url.searchParams.set("query", q);
  url.searchParams.set("x", String(lon));
  url.searchParams.set("y", String(lat));
  url.searchParams.set("radius", String(RADIUS_M));
  url.searchParams.set("category_group_code", "FD6");
  url.searchParams.set("sort", "distance");
  url.searchParams.set("size", String(SIZE));

  try {
    const res = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` }, cache: "no-store" });
    if (!res.ok) {
      console.error("Kakao local error", res.status, await res.text().catch(() => ""));
      return Response.json({ success: false, configured: true, error: "식당 검색에 실패했나이다." }, { status: 502 });
    }
    const json = (await res.json()) as { documents?: Array<Record<string, string>> };
    const places: Place[] = (json.documents ?? []).map((d) => ({
      id: d.id,
      name: d.place_name,
      category: (d.category_name || "").split(">").pop()?.trim() || "음식점",
      address: d.road_address_name || d.address_name || "",
      phone: d.phone || "",
      distance: Number(d.distance) || 0,
      lat: Number(d.y),
      lon: Number(d.x),
      url: d.place_url,
    }));
    return Response.json({ success: true, configured: true, places });
  } catch (e) {
    console.error("Kakao local fetch failed", e);
    return Response.json({ success: false, configured: true, error: "식당 검색에 실패했나이다." }, { status: 502 });
  }
}
