import { Metadata } from "next";
import ResultPageClient from "./client";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const OHANG_DATA: Record<string, { name: string; emoji: string }> = {
  WOOD: { name: "목(木)", emoji: "🌳" },
  FIRE: { name: "화(火)", emoji: "🔥" },
  EARTH: { name: "토(土)", emoji: "🌍" },
  METAL: { name: "금(金)", emoji: "⚔️" },
  WATER: { name: "수(水)", emoji: "💧" },
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  
  const name = (params.n as string) || "나리";
  const food = (params.f as string) || "오늘의 수라";
  const ohangKey = (params.o as string) || "WOOD";
  const ohang = OHANG_DATA[ohangKey] || OHANG_DATA.WOOD;

  const title = `${name}님의 오늘의 수라: ${food}`;
  const description = `${ohang.emoji} ${ohang.name}의 기운으로 점지받은 수라입니다. 수라 PICK에서 나만의 사주 기반 점심 메뉴를 추천받아보세요.`;

  const baseUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
  const ogImageUrl = `${baseUrl}/api/og?n=${encodeURIComponent(name)}&f=${encodeURIComponent(food)}&o=${ohangKey}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${name}님의 수라 PICK 결과`,
        },
      ],
      type: "website",
      siteName: "수라 PICK",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function ResultPage({ searchParams }: Props) {
  const params = await searchParams;
  
  const name = (params.n as string) || "나리";
  const food = (params.f as string) || "비빔밥";
  const ohangKey = (params.o as string) || "WOOD";

  return <ResultPageClient name={name} food={food} ohangKey={ohangKey} />;
}
