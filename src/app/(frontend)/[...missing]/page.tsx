import { notFound } from 'next/navigation'

// Any unmatched path renders the designed not-found page inside the site shell (header, footer)
// instead of the framework's bare default 404. Static and dynamic routes, /admin, /api and
// metadata routes always match first; this only receives true misses.
export default function UnknownPath(): never {
  notFound()
}
