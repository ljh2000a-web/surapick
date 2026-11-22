import type { Metadata, Viewport } from 'next'
import { Song_Myung } from 'next/font/google'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const title = Song_Myung({ weight: '400', variable: '--font-title', display: 'swap' })
// Pretendard v1.3.9 (SIL OFL) 가변 글꼴 — 한글 전체가 한 파일(약 2MB)에 들어 있다
const body = localFont({ src: './fonts/PretendardVariable.woff2', weight: '45 920', variable: '--font-body', display: 'swap' })

export const metadata: Metadata = {
  title: '수라 PICK | 사주로 알아보는 오늘의 수라',
  description: '수라간 나인 오날이 사주팔자로 점지해 드리는 오늘의 점심 메뉴',
  generator: 'Academia',
  icons: {
    icon: [{ url: '/icon-32.png', sizes: '32x32' }, { url: '/icon-192.png', sizes: '192x192' }],
    apple: '/apple-icon.png',
  },
  // 아이폰 '홈 화면에 추가' 시 앱처럼 전체 화면으로
  appleWebApp: { capable: true, title: '수라픽', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: '#FAF5EC',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`bg-background ${title.variable} ${body.variable}`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
