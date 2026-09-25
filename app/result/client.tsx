"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";

import { FOOD_IMAGE_BY_NAME } from "@/lib/saju/foods";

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
  const foodImage = FOOD_IMAGE_BY_NAME[food] || "/images/food/bibimbap.webp";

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
              {ohang.emoji} {ohang.name} 채우기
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
