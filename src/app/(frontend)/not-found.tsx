import Link from 'next/link'

// The header is transparent until the visitor scrolls, with white text, so the
// page has to open on the site navy like every other page (23/12/2026 audit:
// on the old white 404 the name and menu were white on white).
export default function NotFound() {
  return (
    <section className="relative flex min-h-[600px] sm:min-h-screen flex-col items-center justify-center overflow-hidden bg-primary px-6 pt-24 pb-16 text-center">
      <div className="absolute inset-0 bg-gradient-to-b from-primary via-primary to-secondary/60" aria-hidden="true" />
      <div className="relative flex flex-col items-center">
        <span className="font-[family-name:var(--font-inter)] text-sm font-medium uppercase tracking-[0.3em] text-accent">
          404
        </span>
        <h1 className="mt-4 text-4xl font-bold text-white md:text-5xl">
          Page Not Found
        </h1>
        <div className="mt-6 h-[2px] w-20 bg-accent" />
        <p className="mt-6 max-w-md text-white/70">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded bg-accent px-6 py-3 text-sm font-medium uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-primary"
        >
          Back to Home
        </Link>
      </div>
    </section>
  )
}
