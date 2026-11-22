// 화면에서 쓰는 오행 이름·색. globals.css 의 --wood 등과 같은 값 (결과 카드는 html2canvas 저장 때문에 hex 로 직접 쓴다)
export type OhangKey = "WOOD" | "FIRE" | "EARTH" | "METAL" | "WATER";
export const OHANG_ORDER: OhangKey[] = ["WOOD", "FIRE", "EARTH", "METAL", "WATER"];
export const OHANG_LABEL: Record<OhangKey, string> = { WOOD: "목", FIRE: "화", EARTH: "토", METAL: "금", WATER: "수" };
export const OHANG_HANJA: Record<OhangKey, string> = { WOOD: "木", FIRE: "火", EARTH: "土", METAL: "金", WATER: "水" };
export const OHANG_HEX: Record<string, string> = { WOOD: "#4E7D4A", FIRE: "#8E2D2C", EARTH: "#94661C", METAL: "#625C57", WATER: "#2C3E5C" };
