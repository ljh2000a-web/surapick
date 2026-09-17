"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";

// 음식 이미지 매핑
const FOOD_IMAGES: Record<string, string> = {
  "비빔밥": "/images/food/bibimbap.png",
  "샐러드": "/images/food/salad.png",
  "청국장": "/images/food/cheonggukjang.png",
  "보쌈": "/images/food/bossam.png",
  "콩나물국밥": "/images/food/kongnamulgukbap.png",
  "나물밥": "/images/food/namulbap.png",
  "쌈밥": "/images/food/ssambap.png",
  "잡채": "/images/food/japchae.png",
  "마라탕": "/images/food/maratang.png",
  "불고기": "/images/food/bulgogi.png",
  "김치찌개": "/images/food/kimchijjigae.png",
  "제육볶음": "/images/food/jeyukbokkeum.png",
  "순두부찌개": "/images/food/sundubujjigae.png",
  "떡볶이": "/images/food/tteokbokki.png",
  "라면": "/images/food/ramyeon.png",
  "된장찌개": "/images/food/doenjangjjigae.png",
  "소고기덮밥": "/images/food/beefbowl.png",
  "김치볶음밥": "/images/food/kimchibokkeumbap.png",
  "설렁탕": "/images/food/seolleongtang.png",
  "수제비": "/images/food/sujebi.png",
  "김밥": "/images/food/gimbap.png",
  "삼계탕": "/images/food/samgyetang.png",
  "짜장면": "/images/food/jjajangmyeon.png",
  "돈까스": "/images/food/donkatsu.png",
  "삼겹살": "/images/food/samgyeopsal.png",
  "생선구이": "/images/food/grilledfish.png",
  "치킨": "/images/food/chicken.png",
  "갈비": "/images/food/galbi.png",
  "양념치킨": "/images/food/yangnyeomchicken.png",
  "후라이드치킨": "/images/food/friedchicken.png",
  "족발": "/images/food/jokbal.png",
  "냉면": "/images/food/naengmyeon.png",
  "칼국수": "/images/food/kalguksu.png",
  "해물탕": "/images/food/haemultang.png",
  "초밥": "/images/food/sushi.png",
  "회덮밥": "/images/food/hoedeopbap.png",
  "콩국수": "/images/food/kongguksu.png",
  "빙수": "/images/food/bingsu.png",
};

const OHANG_DATA: Record<string, { name: string; emoji: string; gradient: string }> = {
  WOOD: { name: "목(木)", emoji: "🌳", gradient: "from-green-800 to-emerald-900" },
  FIRE: { name: "화(火)", emoji: "🔥", gradient: "from-red-800 to-orange-900" },
  EARTH: { name: "토(土)", emoji: "🌍", gradient: "from-amber-700 to-yellow-800" },
  METAL: { name: "금(金)", emoji: "⚔️", gradient: "from-slate-600 to-gray-700" },
  WATER: { name: "수(水)", emoji: "💧", gradient: "from-blue-800 to-indigo-900" },
};

interface ResultPageClientProps {
  name: string;
  food: string;
  ohangKey: string;
}

export default function ResultPageClient({ name, food, ohangKey }: ResultPageClientProps) {
  const router = useRouter();
  const ohang = OHANG_DATA[ohangKey] || OHANG_DATA.WOOD;
  const foodImage = FOOD_IMAGES[food] || "/images/food/bibimbap.png";

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50 to-orange-50">
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">
          {/* 상단 정보 */}
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">
              {new Date().toLocaleDateString("ko-KR", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
              })}
            </span>
            <span className="text-muted-foreground">수라 PICK</span>
          </div>

          {/* 음식 이미지 */}
          <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${ohang.gradient}`}>
            <div className="text-center py-3">
              <h2 className="text-xl font-bold text-white">수라 PICK</h2>
            </div>
            <div className="relative w-full aspect-[4/3]">
              <Image
                src={foodImage}
                alt={food}
                fill
                className="object-cover"
              />
            </div>
          </div>

          {/* 오행 & 음식 정보 */}
          <div className="text-center space-y-2">
            <span className={`inline-block px-4 py-1 rounded-full text-sm font-medium bg-gradient-to-r ${ohang.gradient} text-white`}>
              {ohang.emoji} {ohang.name}
            </span>
            <h1 className="text-3xl font-bold text-foreground">{food}</h1>
            <p className="text-muted-foreground">{name} 나리께 대령이오</p>
          </div>

          {/* 버튼들 */}
          <div className="space-y-3 pt-4">
            <Button
              onClick={() => router.push("/")}
              className="w-full py-6 text-lg"
            >
              나도 점지받기
            </Button>
          </div>

          {/* 하단 로고 */}
          <div className="text-center pt-4">
            <p className="text-muted-foreground/50 text-xs">수라 PICK - 사주 기반 점심 추천</p>
          </div>
        </div>
      </div>
    </div>
  );
}
