import { toDisplayImageUrl } from '../lib/api'

interface MessageArtworkProps {
  imageUrl?: string | null
  className?: string
  loading?: 'lazy' | 'eager'
}

/** A message's image, or the SOTM logo on brand purple when it has none.
    Decorative either way: the title always sits next to it. */
export default function MessageArtwork({ imageUrl, className = '', loading }: MessageArtworkProps) {
  if (imageUrl) {
    return (
      <img
        src={toDisplayImageUrl(imageUrl)}
        alt=""
        loading={loading}
        className={`aspect-video w-full object-cover ${className}`.trim()}
      />
    )
  }
  return (
    <div
      className={`flex aspect-video w-full items-center justify-center bg-gradient-to-br from-ink to-plum-deep ${className}`.trim()}
    >
      <img src="/images/logo-light.png" alt="" loading={loading} className="w-2/5 max-w-[260px]" />
    </div>
  )
}
