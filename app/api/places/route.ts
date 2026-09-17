// 주변 식당 검색 — 카카오 로컬 API(키워드, 음식점 FD6, 거리순). 키는 서버 환경변수에만.
// 카카오는 메뉴에 단어만 있어도 잡아 오므로(만두 → 베트남 쌀국수집) lib/places/foodSearch 사양으로
// 이름·카테고리를 다시 걸러 점수순으로 돌려준다. 키가 없으면 configured:false → 프론트는 앱 호출 버튼만.
import { specFor, scorePlace } from "@/lib/places/foodSearch";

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
  match: "name" | "category" | "cuisine"; // 어떻게 걸렸는지 (UI 배지용)
}

const RADIUS_M = 2000;
const PAGE_SIZE = 15;
const RETURN = 8;
const STRONG_MIN = 3; // 이름/카테고리 적중이 이보다 적으면 2차 검색어로 보강

type KakaoDoc = Record<string, string>;

async function kakaoSearch(key: string, q: string, lat: number, lon: number, sort: "distance" | "accuracy" = "distance"): Promise<KakaoDoc[]> {
  const url = new URL("https://dapi.kakao.com/v2/local/search/keyword.json");
  url.searchParams.set("query", q);
  url.searchParams.set("x", String(lon));
  url.searchParams.set("y", String(lat));
  url.searchParams.set("radius", String(RADIUS_M));
  url.searchParams.set("category_group_code", "FD6");
  url.searchParams.set("sort", sort);
  url.searchParams.set("size", String(PAGE_SIZE));
  const res = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` }, cache: "no-store" });
  if (!res.ok) throw new Error(`kakao ${res.status} ${await res.text().catch(() => "")}`);
  const json = (await res.json()) as { documents?: KakaoDoc[] };
  return json.documents ?? [];
}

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

  const spec = specFor(q);
  try {
    const byId = new Map<string, { doc: KakaoDoc; score: number }>();
    const absorb = (docs: KakaoDoc[]) => {
      for (const d of docs) {
        if (byId.has(d.id)) continue;
        const score = scorePlace(spec, { name: d.place_name, categoryFull: d.category_name || "", distance: Number(d.distance) || 0 });
        if (score > 0) byId.set(d.id, { doc: d, score });
      }
    };

    // 거리순 + 정확도순(이름 일치 우대) 두 번 받아 합친다 — 거리순만 보면 가까운 일반 식당이 전문점을 밀어낸다
    const [byDist, byAcc] = await Promise.all([kakaoSearch(key, spec.q, lat, lon, "distance"), kakaoSearch(key, spec.q, lat, lon, "accuracy")]);
    absorb(byDist);
    absorb(byAcc);
    const strong = () => [...byId.values()].filter((v) => v.score >= 3).length;
    if (strong() < STRONG_MIN && spec.alt && spec.alt !== spec.q) {
      absorb(await kakaoSearch(key, spec.alt, lat, lon, "distance"));
    }

    const ranked = [...byId.values()]
      .sort((a, b) => b.score - a.score || (Number(a.doc.distance) || 0) - (Number(b.doc.distance) || 0))
      .slice(0, RETURN);

    const places: Place[] = ranked.map(({ doc: d, score }) => ({
      id: d.id,
      name: d.place_name,
      category: (d.category_name || "").split(">").pop()?.trim() || "음식점",
      address: d.road_address_name || d.address_name || "",
      phone: d.phone || "",
      distance: Number(d.distance) || 0,
      lat: Number(d.y),
      lon: Number(d.x),
      url: d.place_url,
      match: score >= 5 ? "name" : score >= 3 ? "category" : "cuisine",
    }));
    return Response.json({ success: true, configured: true, places });
  } catch (e) {
    console.error("Kakao local failed", e);
    return Response.json({ success: false, configured: true, error: "식당 검색에 실패했나이다." }, { status: 502 });
  }
}
