import Link from 'next/link'
import type { ReactNode } from 'react'

type LegalShellProps = {
  title: string
  children: ReactNode
}

export default function LegalShell({ title, children }: LegalShellProps) {
  return (
    <div className="font-montserrat min-h-screen bg-[#f7f9fc] text-[#1a2f4a]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#1a2f4a]/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-white font-bold text-lg tracking-tight">
            Pipe<span className="text-[#F5C518]">Sketch</span>Pro
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-white/70 text-sm font-semibold hover:text-white transition-colors"
            >
              Home
            </Link>
            <Link
              href="/login"
              className="text-white/70 text-sm font-semibold hover:text-white transition-colors"
            >
              Log In
            </Link>
          </div>
        </div>
      </nav>

      <header className="bg-gradient-to-br from-[#0d1f33] via-[#1a3a5c] to-[#0d1f33] pt-14">
        <div className="max-w-3xl mx-auto px-4 py-14 sm:py-16">
          <p className="text-[#F5C518] text-xs sm:text-sm font-black tracking-widest uppercase mb-3">
            pipesketchpro.com
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
            {title}
          </h1>
          <p className="text-white/60 text-sm sm:text-base font-medium mt-4">
            Effective December 21, 2026
          </p>
          <p className="text-white/45 text-sm font-medium mt-1">
            PipeSketch Pro, operated by Debs AI Solutions / True Freedom Holdings, Kerrville, TX
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10 sm:py-14">
        <article className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-8">
          {children}
        </article>
      </main>

      <footer className="bg-[#0a1828] border-t border-white/5 py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <p className="text-white/70 font-bold text-lg">
                Pipe<span className="text-[#F5C518]">Sketch</span>Pro
              </p>
              <p className="text-white/30 text-xs font-medium mt-1 max-w-sm">
                © {new Date().getFullYear()} PipeSketch Pro. Operated by Debs AI Solutions / True Freedom Holdings, Kerrville, TX.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <Link href="/" className="text-white/40 hover:text-white/70 font-medium transition-colors">
                Home
              </Link>
              <Link href="/privacy" className="text-white/40 hover:text-white/70 font-medium transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-white/40 hover:text-white/70 font-medium transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <section>
      <h2 className="text-xl font-black text-[#1a2f4a] mb-3 pl-3 border-l-4 border-[#F5C518]">
        {heading}
      </h2>
      <div className="space-y-3 text-[#1a2f4a]/75 text-sm sm:text-base font-medium leading-relaxed">
        {children}
      </div>
    </section>
  )
}
