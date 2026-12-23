import type { Book } from '../data'

/** Covers come in different shapes, so each one stands on the bottom edge of
    its space at its true proportions, the way books stand on a shelf. */
export default function BookCover({ book, className = '' }: { book: Book; className?: string }) {
  return (
    <span className={`flex items-end ${className}`}>
      <img
        src={book.coverImage}
        alt={`Cover of ${book.title}`}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full shadow-[0_14px_24px_-12px_rgba(23,18,38,0.55)]"
      />
    </span>
  )
}
