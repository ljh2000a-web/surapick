import type { MetadataRoute } from "next";

// 홈 화면에 추가했을 때 앱처럼(주소창 없이) 열리게 하는 설정
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "수라 PICK",
    short_name: "수라픽",
    description: "사주로 고르는 오늘의 수라",
    lang: "ko",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF5EC",
    theme_color: "#FAF5EC",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
