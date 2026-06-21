import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Interior Studio — Lightweight CAD',
  description: 'Design your space with AI-assisted 3D planning',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
