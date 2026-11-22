import type { Metadata } from 'next'
import { Song_Myung } from 'next/font/google'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const title = Song_Myung({ weight: '400', variable: '--font-title', display: 'swap' })
// Pretendard v1.3.9 (SIL OFL) 가변 글꼴 — 한글 전체가 한 파일(약 2MB)에 들어 있다
const body = localFont({ src: './fonts/PretendardVariable.woff2', weight: '45 920', variable: '--font-body', display: 'swap' })

export const metadata: Metadata = {
  title: '수라 PICK | 사주로 알아보는 오늘의 수라',
  description: '궁녀가 사주팔자로 점지해드리는 오늘의 점심 메뉴',
  generator: 'Academia',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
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
