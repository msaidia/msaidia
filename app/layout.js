import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'FootPulse Live Dashboard',
  description: 'Professional football live scores and TV channel dashboard'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-bg/90 backdrop-blur">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-xl font-extrabold tracking-wide text-accent">FootPulse</Link>
            <div className="flex gap-4 text-sm text-slate-300">
              <Link href="/">Dashboard</Link>
              <Link href="/results">Results</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
