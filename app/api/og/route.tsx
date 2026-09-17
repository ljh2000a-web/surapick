import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

const OHANG_DATA: Record<string, { name: string; emoji: string; color: string }> = {
  WOOD: { name: "목(木)", emoji: "🌳", color: "#228B22" },
  FIRE: { name: "화(火)", emoji: "🔥", color: "#DC143C" },
  EARTH: { name: "토(土)", emoji: "🌍", color: "#DAA520" },
  METAL: { name: "금(金)", emoji: "⚔️", color: "#708090" },
  WATER: { name: "수(水)", emoji: "💧", color: "#4169E1" },
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const name = searchParams.get("n") || "나리";
  const food = searchParams.get("f") || "비빔밥";
  const ohangKey = searchParams.get("o") || "WOOD";
  const ohang = OHANG_DATA[ohangKey] || OHANG_DATA.WOOD;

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
          background: "linear-gradient(135deg, #8B4513 0%, #654321 50%, #4A3520 100%)",
          fontFamily: "sans-serif",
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
            background: "linear-gradient(180deg, #FDF8F3 0%, #F5EDE4 100%)",
            borderRadius: "24px",
            padding: "48px 64px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            border: "3px solid #8B4513",
          }}
        >
          {/* 타이틀 */}
          <div
            style={{
              fontSize: "28px",
              color: "#8B4513",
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
            {ohang.emoji} {ohang.name}
          </div>

          {/* 음식 이름 */}
          <div
            style={{
              fontSize: "64px",
              fontWeight: "bold",
              color: "#2D1810",
              marginBottom: "16px",
            }}
          >
            {food}
          </div>

          {/* 사용자 이름 */}
          <div
            style={{
              fontSize: "24px",
              color: "#6B4423",
            }}
          >
            {name} 나리께 대령이오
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
    }
  );
}
