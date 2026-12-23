import Photo from './Photo'
import type { PhotoName } from '../data'

interface PageHeaderProps {
  title: string
  lede?: string
  photo?: { name: PhotoName; alt: string; position?: string }
}

/** Dark page header used on every inner page, with an optional portrait that
    fills the right side of the screen. */
export default function PageHeader({ title, lede, photo }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-ink text-parchment">
      {photo && (
        <Photo
          name={photo.name}
          alt={photo.alt}
          priority
          sizes="(min-width: 768px) 42vw, 100vw"
          className={`aspect-[5/4] w-full object-cover md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:h-full md:w-[42%] ${photo.position ?? 'object-[50%_20%]'}`}
        />
      )}
      <div className={`container-site flex flex-col justify-center py-14 sm:py-20 ${photo ? 'md:min-h-[30rem]' : ''}`}>
        <div className={photo ? 'md:w-[52%] md:pr-6' : 'max-w-3xl'}>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-[3.5rem]">{title}</h1>
          <span className="blade !mt-5 !w-24" aria-hidden="true" />
          {lede && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-parchment/80">{lede}</p>}
        </div>
      </div>
    </header>
  )
}
