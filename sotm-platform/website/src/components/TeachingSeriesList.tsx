import { TEACHING_SERIES } from '../data'

/** Teaching series on YouTube, used on Home and Messages. */
export default function TeachingSeriesList() {
  return (
    <>
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {TEACHING_SERIES.map((series) => (
          <li key={series.url}>
            <a href={series.url} target="_blank" rel="noopener noreferrer" className="group block">
              <img
                src={`https://i.ytimg.com/vi/${series.videoId}/mqdefault.jpg`}
                alt=""
                width={320}
                height={180}
                loading="lazy"
                className="aspect-video w-full bg-ink object-cover"
              />
              <h3 className="mt-4 text-xl font-bold leading-snug group-hover:text-plum">{series.title}</h3>
              <p className="mt-1 text-ink-mute">{series.description}</p>
              <span className="mt-2 inline-block font-display font-semibold text-plum underline underline-offset-4">
                Watch the series
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
