// 음식 이름으로 주변 식당 찾기 — /api/places 와 추천(주변에 없는 음식 빼기)이 같이 쓴다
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

async function kakaoSearch(key: string, q: string, lat: number, lon: number, sort: "distance" | "accuracy" = "distance", group: "FD6" | "CE7" = "FD6"): Promise<KakaoDoc[]> {
  const url = new URL("https://dapi.kakao.com/v2/local/search/keyword.json");
  url.searchParams.set("query", q);
  url.searchParams.set("x", String(lon));
  url.searchParams.set("y", String(lat));
  url.searchParams.set("radius", String(RADIUS_M));
  url.searchParams.set("category_group_code", group); // FD6 음식점 · CE7 카페
  url.searchParams.set("sort", sort);
  url.searchParams.set("size", String(PAGE_SIZE));
  const res = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` }, cache: "no-store" });
  if (!res.ok) throw new Error(`kakao ${res.status} ${await res.text().catch(() => "")}`);
  const json = (await res.json()) as { documents?: KakaoDoc[] };
  return json.documents ?? [];
}

/** 주변(반경 2km) 식당을 점수순으로. 카카오 실패는 throw */
export async function searchPlaces(key: string, q: string, lat: number, lon: number): Promise<Place[]> {
  const spec = specFor(q);
  const byId = new Map<string, { doc: KakaoDoc; score: number }>();
  const absorb = (docs: KakaoDoc[]) => {
    for (const d of docs) {
      if (byId.has(d.id)) continue;
      const score = scorePlace(spec, { name: d.place_name, categoryFull: d.category_name || "", distance: Number(d.distance) || 0 });
      if (score > 0) byId.set(d.id, { doc: d, score });
    }
  };

  // 거리순 + 정확도순(이름 일치 우대) 두 번 받아 합친다 — 거리순만 보면 가까운 일반 식당이 전문점을 밀어낸다
  // 디저트는 카페(CE7)와 음식점 속 간식·베이커리(FD6)를 거리순으로 하나씩
  const [byDist, byAcc] = await Promise.all(
    spec.dessert
      ? [kakaoSearch(key, spec.q, lat, lon, "distance", "CE7"), kakaoSearch(key, spec.q, lat, lon, "distance", "FD6")]
      : [kakaoSearch(key, spec.q, lat, lon, "distance"), kakaoSearch(key, spec.q, lat, lon, "accuracy")],
  );
  absorb(byDist);
  absorb(byAcc);
  const strong = () => [...byId.values()].filter((v) => v.score >= 3).length;
  if (strong() < STRONG_MIN && spec.alt && spec.alt !== spec.q) {
    absorb(await kakaoSearch(key, spec.alt, lat, lon, "distance", spec.dessert ? "CE7" : "FD6"));
  }

  const ranked = [...byId.values()]
    .sort((a, b) => b.score - a.score || (Number(a.doc.distance) || 0) - (Number(b.doc.distance) || 0))
    .slice(0, RETURN);

  return ranked.map(({ doc: d, score }) => ({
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
}
