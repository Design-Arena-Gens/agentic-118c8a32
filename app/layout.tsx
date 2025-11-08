import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Alien Chase ? AI Video Generator',
  description: 'Canvas-based animation captured to WebM video',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
