import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Travel Planner',
  description: 'Plan your travel projects',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="bg-white border-b shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-6">
            <Link href="/projects" className="text-xl font-bold text-blue-700 hover:text-blue-900">
              Travel Planner
            </Link>
            <nav>
              <Link href="/projects" className="text-sm text-gray-600 hover:text-gray-900">
                Projects
              </Link>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
