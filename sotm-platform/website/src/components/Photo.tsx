import type { PhotoName } from '../data'

interface PhotoProps {
  name: PhotoName
  alt: string
  className?: string
  /** How wide the photo shows, so phones download the small file */
  sizes?: string
  priority?: boolean
}

/** A ministry photo from /public/images/photos in two sizes. */
export default function Photo({ name, alt, className = '', sizes = '(min-width: 1024px) 50vw, 100vw', priority }: PhotoProps) {
  const wide = name === 'portrait-wide'
  const single = name === 'portrait-grey-suit'
  return (
    <img
      src={`/images/photos/${name}-800.webp`}
      srcSet={single ? undefined : `/images/photos/${name}-800.webp 800w, /images/photos/${name}-1600.webp 1600w`}
      sizes={single ? undefined : sizes}
      alt={alt}
      width={wide ? 1000 : 800}
      height={wide ? 800 : 1000}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
    />
  )
}
