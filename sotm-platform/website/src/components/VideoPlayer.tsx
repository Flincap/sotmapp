import { useState } from 'react'
import Photo from './Photo'
import type { PhotoName } from '../data'

interface VideoPlayerProps {
  playlistId: string
  title: string
  label: string
  photo: PhotoName
}

/** Shows a photo first and loads YouTube only after a tap, which saves data
    for visitors on mobile networks. */
export default function VideoPlayer({ playlistId, title, label, photo }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <iframe
        className="aspect-video w-full bg-black"
        src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden bg-black text-left"
    >
      <Photo name={photo} alt="" className="h-full w-full object-cover object-[50%_18%]" />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex items-center gap-4 p-5 sm:p-7">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold text-ink transition-colors group-hover:bg-gold-bright">
          <svg width="20" height="22" viewBox="0 0 20 22" fill="currentColor" aria-hidden="true">
            <path d="M2 1.5v19L19 11 2 1.5Z" />
          </svg>
        </span>
        <span className="font-display text-lg font-bold leading-snug text-white sm:text-xl">{label}</span>
      </span>
    </button>
  )
}
