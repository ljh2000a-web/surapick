// 오늘의 학식 — 식단 페이지·사진에서 오늘 메뉴를 뽑는다.
// 우리 학교(knuh.ac.kr)는 전용 읽기로 정확히, 그 밖의 링크·사진은 Gemini 가 읽는다. 초·중·고는 나이스(lib/schools.ts).

export type MealSlot = "breakfast" | "lunch" | "dinner";
export const MEAL_LABEL: Record<MealSlot, string> = { breakfast: "아침", lunch: "점심", dinner: "저녁" };

export interface DayMenu {
  date: string; // YYYY-MM-DD
  meals: Partial<Record<MealSlot, string[]>>;
  notes?: { slot?: MealSlot; text: string }[]; // 안내 — slot 이 있으면 그 끼니에만 보인다
}

export interface CafeteriaResult {
  success: true;
  source: "school" | "ai" | "neis";
  place?: string;
  day: DayMenu | null; // 오늘 메뉴를 못 찾으면 null
  message?: string;
  url?: string; // 원문 링크 (링크로 읽었을 때)
  shared?: boolean; // 다른 사람이 등록한 링크·오늘 읽어 둔 결과를 썼으면 true
  registered?: { id: string; name: string }; // 이번에 공용 목록에 올라간 학교
}

/** 지금 시각으로 궁금할 끼니 추정: ~9시 아침, 10~15시 점심, 그 뒤 저녁 */
export function slotAt(hour: number): MealSlot {
  if (hour < 10) return "breakfast";
  if (hour < 15) return "lunch";
  return "dinner";
}

/** "백미밥/된장국/돈까스&소스(★안내)" → 메뉴 목록과 괄호 안내 분리 */
export function splitItems(raw: string): { items: string[]; notes: string[] } {
  const notes: string[] = [];
  const cleaned = raw.replace(/\(([^)]*★[^)]*|[^)]*이용 가능[^)]*)\)/g, (_, n: string) => {
    notes.push(n.replace(/★/g, "").trim());
    return "";
  });
  const items = cleaned.split("/").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
  return { items, notes };
}

const SLOT_BY_KO: Record<string, MealSlot> = { 조식: "breakfast", 중식: "lunch", 석식: "dinner" };

/** 한국전통문화대학교 식단 페이지 (www.knuh.ac.kr/mep/ots/meal/...) */
export function isKnuhMealUrl(u: URL): boolean {
  return /(^|\.)knuh\.ac\.kr$/.test(u.hostname) && u.pathname.startsWith("/mep/ots/meal/");
}

export function parseKnuh(html: string, date: string): DayMenu | null {
  const body = html.replace(/<!--[\s\S]*?-->/g, "");
  // 날마다 <input name="mealDate" value="YYYY-MM-DD"> 뒤에 조식·중식·석식 <td> 쌍이 온다
  const marks = [...body.matchAll(/name="mealDate"\s+value="(\d{4}-\d{2}-\d{2})"/g)];
  const i = marks.findIndex((m) => m[1] === date);
  if (i < 0) return null;
  const chunk = body.slice(marks[i].index, i + 1 < marks.length ? marks[i + 1].index : body.indexOf("</table>", marks[i].index));
  const day: DayMenu = { date, meals: {}, notes: [] };
  const seen = new Set<string>();
  for (const m of chunk.matchAll(/<td>\s*(조식|중식|석식)\s*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/g)) {
    const text = m[2].replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    const { items, notes } = splitItems(text);
    // "미운영", "휴무" 같은 한 단어는 메뉴가 아니다
    if (items.length && !(items.length === 1 && /운영|휴무|없음/.test(items[0]))) day.meals[SLOT_BY_KO[m[1]]] = items;
    for (const n of notes) if (!seen.has(n)) { seen.add(n); day.notes!.push({ slot: SLOT_BY_KO[m[1]], text: n }); }
  }
  return Object.keys(day.meals).length ? day : { ...day, meals: {} };
}

/** HTML → 본문 글자 (AI 에 보낼 용도) */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(tr|p|div|li|h\d|br|table|caption)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}
