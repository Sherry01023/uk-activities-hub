import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UK活动合集 | Jocelyn\'s UK Life',
  description: '英国留学生和工作党的活动合集 — 免费薅羊毛、线下展览、美食推荐、线上福利',
  openGraph: {
    title: 'UK活动合集 | Jocelyn\'s UK Life',
    description: '英国留学生和工作党的活动合集',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
