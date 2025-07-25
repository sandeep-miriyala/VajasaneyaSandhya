import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Link from 'next/link'
import { getAllSlugs } from '@/lib/pages'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'వాజసనేయీసంధ్యా',
  description: 'వాజసనేయీసంధ్యావందనము - తెలుగు సాంప్రదాయ ఆచారాల వెబ్‌సైట్',
  manifest: '/manifest.json',
  themeColor: '#000000',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const slugs = getAllSlugs()

  return (
    <html lang="te" suppressHydrationWarning>
      <body className={`${inter.className} bg-white dark:bg-black text-black dark:text-white`}>
        <header className="text-center p-4 shadow bg-blue-100 dark:bg-zinc-900">
          <h1 className="text-2xl font-bold text-blue-800 dark:text-white">
            వాజసనేయీ సంధ్యావందనము
          </h1>
          <nav className="mt-4 flex flex-wrap justify-center gap-3 text-sm md:text-base">
            {slugs.map((slug) => (
              <Link
                key={slug}
                href={`/${slug}`}
                className="text-blue-700 dark:text-blue-300 hover:underline"
              >
                {slug.replace(/-/g, ' ')}
              </Link>
            ))}
          </nav>
        </header>
        <main className="p-4 max-w-4xl mx-auto">{children}</main>
        <footer className="text-center p-4 mt-12 border-t text-sm text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} వాజసనేయీ సంధ్యా · Developed with ❤️
        </footer>
      </body>
    </html>
  )
}
