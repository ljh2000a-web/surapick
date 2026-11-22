import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

import { OHANG_DATA } from "@/lib/saju/comments";
import { OHANG_HEX } from "@/lib/ohang-ui";

// 기본 글꼴엔 한글이 없어 그림에 쓰인 글자만 구글 폰트에서 받아 온다 (실패하면 글꼴 없이라도 그린다)
async function loadKoreanFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700&text=${encodeURIComponent(text)}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  // 주소로 들어오는 값이라 길이를 자른다
  const name = (searchParams.get("n") || "나리").slice(0, 20);
  const food = (searchParams.get("f") || "비빔밥").slice(0, 20);
  const ohangKey = searchParams.get("o") || "WOOD";
  const key = (ohangKey in OHANG_DATA ? ohangKey : "WOOD") as keyof typeof OHANG_DATA;
  const ohang = { ...OHANG_DATA[key], color: OHANG_HEX[key] };

  const texts = `수라 PICK ${ohang.name} 채우기 ${food} ${name} 나리께 대령이오 사주 기반 점심 추천 서비스`;
  const font = await loadKoreanFont(texts);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #8E2D2C 0%, #6E2322 100%)",
          fontFamily: "NotoSansKR",
        }}
      >
        {/* 배경 패턴 */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.1,
            background: "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)",
            backgroundSize: "20px 20px",
          }}
        />
        
        {/* 메인 카드 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#FAF5EC",
            borderRadius: "24px",
            padding: "48px 64px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            border: "3px solid #F2E8D8",
          }}
        >
          {/* 타이틀 */}
          <div
            style={{
              fontSize: "28px",
              color: "#8E2D2C",
              marginBottom: "16px",
              fontWeight: "bold",
            }}
          >
            수라 PICK
          </div>

          {/* 오행 뱃지 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: ohang.color,
              color: "white",
              padding: "8px 20px",
              borderRadius: "20px",
              fontSize: "20px",
              marginBottom: "24px",
            }}
          >
            {`${ohang.name} 채우기`}
          </div>

          {/* 음식 이름 */}
          <div
            style={{
              fontSize: "64px",
              fontWeight: "bold",
              color: "#241D1A",
              marginBottom: "16px",
            }}
          >
            {food}
          </div>

          {/* 사용자 이름 */}
          <div
            style={{
              fontSize: "24px",
              color: "#6E6058",
            }}
          >
            {`${name} 나리께 대령이오`}
          </div>
        </div>

        {/* 하단 브랜딩 */}
        <div
          style={{
            position: "absolute",
            bottom: "32px",
            fontSize: "16px",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          사주 기반 점심 추천 서비스
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: font ? [{ name: "NotoSansKR", data: font, weight: 700, style: "normal" }] : undefined,
    }
  );
}
