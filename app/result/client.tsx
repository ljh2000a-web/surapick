"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";

import { FOOD_IMAGE_BY_NAME } from "@/lib/saju/foods";

import { OHANG_DATA } from "@/lib/saju/comments";
import { OHANG_HEX } from "@/lib/ohang-ui";

interface ResultPageClientProps {
  name: string;
  food: string;
  ohangKey: string;
}

export default function ResultPageClient({ name, food, ohangKey }: ResultPageClientProps) {
  const router = useRouter();
  const key = (ohangKey in OHANG_DATA ? ohangKey : "WOOD") as keyof typeof OHANG_DATA;
  const ohang = { name: OHANG_DATA[key].name, hex: OHANG_HEX[key] };
  const foodImage = FOOD_IMAGE_BY_NAME[food] || "/images/food/bibimbap.webp";

  return (
    <main className="min-h-screen bg-background bg-[radial-gradient(ellipse_at_top,#F2E8D8_0%,transparent_60%)] px-4 py-8">
      <div className="w-full max-w-sm mx-auto">
        <div className="overflow-hidden rounded-3xl bg-[#FFFDF8] border border-border shadow-xl">
          <div className="relative w-full aspect-[4/3]">
            <Image src={foodImage} alt={food} fill sizes="384px" className="object-cover" priority />
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(36,29,26,0.6) 0%, rgba(36,29,26,0) 45%)" }} />
            <span className="absolute top-3 left-4 font-serif font-bold text-[#FAF5EC]">수라 PICK</span>
          </div>
          <div className="px-5 pt-5 pb-6 text-center">
            <span className="inline-block rounded-full px-3 py-1 text-xs font-bold text-[#FAF5EC]" style={{ background: ohang.hex }}>
              {ohang.name} 채우기
            </span>
            <h1 className="font-serif text-3xl font-bold text-foreground mt-2">{food}</h1>
            <p className="text-muted-foreground text-sm mt-1">{name} 나리께 대령이오</p>
          </div>
        </div>

        <div className="flex items-end gap-3 mt-6">
          <div className="relative w-20 h-[200px] flex-shrink-0">
            <Image src="/images/nain.webp" alt="오날" fill sizes="80px" className="object-contain object-bottom" />
          </div>
          <div className="flex-1 bg-input border border-border rounded-2xl rounded-bl-sm px-4 py-3 mb-6 text-sm leading-relaxed break-keep">
            나리도 오늘의 수라를 점지받아 보시겠사옵니까?
          </div>
        </div>

        <Button onClick={() => router.push("/")} className="w-full h-14 mt-4 text-lg font-bold rounded-2xl hover:bg-primary/90">
          나도 점지받기
        </Button>
        <p className="text-center text-muted-foreground/60 text-xs mt-6">수라 PICK · 사주로 고르는 오늘의 점심</p>
      </div>
    </main>
  );
}
