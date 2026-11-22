import { Metadata } from "next";
import ResultPageClient from "./client";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

import { OHANG_DATA } from "@/lib/saju/comments";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  
  const name = (params.n as string) || "나리";
  const food = (params.f as string) || "오늘의 수라";
  const ohangKey = (params.o as string) || "WOOD";
  const ohang = OHANG_DATA[ohangKey as keyof typeof OHANG_DATA] || OHANG_DATA.WOOD;

  const title = `${name}님의 오늘의 수라: ${food}`;
  const description = `${ohang.emoji} ${ohang.name}의 기운으로 점지받은 수라입니다. 수라 PICK에서 나만의 사주 기반 점심 메뉴를 추천받아보세요.`;

  // 공유 미리보기는 카카오톡 등 외부 수집기가 가져가므로 보호가 걸릴 수 있는 배포별 주소 대신 운영 도메인을 쓴다
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const baseUrl = host ? `https://${host}` : "http://localhost:3000";
  const ogImageUrl = `${baseUrl}/api/og?n=${encodeURIComponent(name)}&f=${encodeURIComponent(food)}&o=${encodeURIComponent(ohangKey)}`;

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
