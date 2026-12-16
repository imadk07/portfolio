// The root layout: page title and description, the global stylesheets, and the serif font preload.
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { content as copy } from '@/content/profile';
import '@/styles/fonts.css';
import '@/styles/theme.css';

export const metadata: Metadata = {
  title: copy.site.title,
  description: copy.site.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // The hero name is set in Newsreader, so fetch it before the stylesheet asks for it.
  preload('/fonts/newsreader-opsz-400-subset.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  // The role and navigation use Instrument Sans on the first screen.
  preload('/fonts/instrument-sans-latin-wght-normal.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
