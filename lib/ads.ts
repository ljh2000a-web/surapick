// 로딩 화면 광고 배너 설정
// 1) 아래 두 환경변수가 모두 있으면 구글 애드센스를 띄운다
//    NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
//    NEXT_PUBLIC_ADSENSE_SLOT=1234567890
// 2) 없으면 HOUSE_ADS(직접 넣는 배너) 중 하나를 무작위로 보여 준다
// 3) 둘 다 없으면 "광고 자리" 안내를 보여 준다

export interface HouseAd {
  image: string; // public/ads/ 에 넣은 이미지 경로 (가로 3.2 : 세로 1, 권장 640×200)
  href: string; // 누르면 열 주소
  alt: string; // 이미지 설명 (스크린리더용)
}

// 예) { image: "/ads/sample.webp", href: "https://example.com", alt: "○○식당 점심 할인" },
export const HOUSE_ADS: HouseAd[] = [];

export const ADSENSE = {
  client: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "",
  slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "",
};
