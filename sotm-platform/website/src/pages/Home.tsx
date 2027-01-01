import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BookRiver from '../components/BookRiver'
import Drift from '../components/Drift'
import Leverage from '../components/Leverage'
import Lit from '../components/Lit'
import Marked from '../components/Mark'
import MorningDew from '../components/MorningDew'
import Nations from '../components/Nations'
import Seo from '../components/Seo'
import Stage from '../components/Stage'
import Stretch from '../components/Stretch'
import TeachingSeriesList from '../components/TeachingSeriesList'
import { SotmFeed, fetchFeatured, formatDate, isSotmMessage, type ApiMessage } from '../lib/api'
import { BOOKS, SITE_DESCRIPTION, VISION, VISION_REF, upcomingEvents } from '../data'

const PARTNER = ['Partner', 'with us']

export default function Home() {
  const events = upcomingEvents().slice(0, 3)

  // Featured messages first, then the newest. If the library is offline the
  // moving titles stay hidden.
  const [latest, setLatest] = useState<ApiMessage[]>([])
  useEffect(() => {
    const controller = new AbortController()
    void Promise.allSettled([
      fetchFeatured(controller.signal),
      new SotmFeed().next(12, controller.signal),
    ]).then(([featured, newest]) => {
      if (controller.signal.aborted) return
      const all = [
        ...(featured.status === 'fulfilled' ? featured.value.filter(isSotmMessage) : []),
        ...(newest.status === 'fulfilled' ? newest.value : []),
      ]
      setLatest(all.filter((m, i) => all.findIndex((x) => x.id === m.id) === i).slice(0, 12))
    })
    return () => controller.abort()
  }, [])

  const half = Math.ceil(latest.length / 2)
  const rows = latest.length > 3 ? [latest.slice(0, half), latest.slice(half)] : latest.length ? [latest] : []

  return (
    <>
      <Seo title="Teaching New Creation Realities" description={SITE_DESCRIPTION} />

      <Stage
        size="home"
        look="navy"
        lines={['New Creation *Realities*']}
        phoneLines={['New Creation', '*Realities*']}
        cutout={{ name: 'segun-and-funke-2027', alt: 'Apostle Segun Obadje and Pastor Funke Obadje', at: '66%' }}
        lede="Taught with simplicity and clarity by Apostle Segun Obadje and Pastor Funke Obadje."
      >
        <Link to="/messages" className="btn-sun">
          Listen to messages
        </Link>
        <a href="#morning-dew" className="link">
          Join Morning Dew
        </a>
      </Stage>

      <MorningDew />

      {/* Messages: the real titles from the library, moving past */}
      <section className="overflow-hidden look-page pt-12 lg:pt-16">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="h-big draws">
            <Marked text="Hear the *Word*" />
          </h2>
          <Link to="/messages" className="btn-navy">
            Hear them all
          </Link>
        </div>
        {rows.length > 0 && (
          <div className="mt-5 pb-10 lg:mt-7 lg:pb-12">
            {rows.map((row, r) => (
              <Drift key={r} label="Latest messages" speed={r ? -48 : 48} className="py-2">
                {(copy) =>
                  row.map((m) => (
                    <li key={m.id} className="mr-9 shrink-0 sm:mr-14">
                      <Link
                        to={`/messages/${m.id}`}
                        state={{ message: m }}
                        tabIndex={copy ? -1 : undefined}
                        className="title-drift block whitespace-nowrap px-1 font-news font-medium"
                      >
                        <span className="mark">{m.title}</span>
                        <span className="mt-1 block font-sans text-base font-semibold tracking-normal text-navy-mute">
                          {formatDate(m.date)}
                        </span>
                      </Link>
                    </li>
                  ))
                }
              </Drift>
            ))}
          </div>
        )}
        <TeachingSeriesList />
      </section>

      <section className="overflow-hidden look-page pt-12 lg:pt-16">
        <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className="h-big draws">
            <Marked text="Books to *grow* with" />
          </h2>
          <Link to="/books" className="btn-navy">
            See all {BOOKS.length}
          </Link>
        </div>
        <BookRiver />
      </section>

      <Leverage />

      {/* Meetings show only when a confirmed date is in data.ts */}
      {events.length > 0 && (
        <section className="gutter look-page py-12">
          <h2 className="h-big">Meetings</h2>
          <ul className="mt-7 space-y-8">
            {events.map((event) => (
              <li key={`${event.title}-${event.isoDate}`}>
                <p className="text-lg font-bold text-navy">{event.dateLabel}</p>
                <h3 className="h-mid mt-1">{event.title}</h3>
                <p className="mt-2 text-lg">
                  {event.venue}, {event.city}
                </p>
              </li>
            ))}
          </ul>
          <Link to="/events" className="btn-navy mt-7">
            See all events
          </Link>
        </section>
      )}

      {/* His name as the brand guide sets it: APOSTLE on its own line, in yellow,
          with letters of the same height. He stands clear of the words. */}
      <section className="look-navy relative isolate overflow-hidden lg:min-h-[35rem]">
        <div className="absolute inset-0 -z-10 overflow-hidden [--light:76%]" aria-hidden="true">
          <div className="blue-light" />
        </div>
        <div className="gutter flex flex-col items-start justify-center pt-12 lg:min-h-[35rem] lg:w-[56%] lg:py-14">
          <h2 className="h-big">
            <span className="block text-sun">Apostle</span>
            <span className="block whitespace-nowrap">Segun Obadje</span>
          </h2>
          <p className="lede mt-4 max-w-md font-semibold">
            President of SOTM and Set-Man of God&rsquo;s Love Tabernacle (GLT) Church Worldwide.
          </p>
          <Link to="/about" className="btn-sun mt-6">
            Read his story
          </Link>
        </div>
        <img
          src="/images/cutouts/grey-suit-looking-left-l.webp"
          srcSet="/images/cutouts/grey-suit-looking-left-s.webp 717w, /images/cutouts/grey-suit-looking-left-l.webp 1148w"
          sizes="(min-width: 1024px) 40vw, 90vw"
          alt="Apostle Segun Obadje smiling"
          loading="lazy"
          className="ml-auto mt-2 h-[84vw] w-auto max-w-none sm:h-[24rem] lg:absolute lg:bottom-0 lg:right-0 lg:mt-0 lg:h-[92%]"
        />
        <span aria-hidden="true" className="absolute inset-x-5 bottom-5 h-[2px] bg-sun sm:inset-x-8 lg:inset-x-14 lg:bottom-7" />
      </section>

      {/* The nations */}
      <section className="look-page overflow-hidden">
        <div className="gutter grid items-center gap-6 py-12 lg:grid-cols-[1.15fr_1fr] lg:py-16">
          <div>
            <h2 className="font-bold">Our vision</h2>
            <span aria-hidden="true" className="line-in mb-6 mt-3 block h-[2px] bg-navy" />
            <Lit className="h-mid">{VISION}</Lit>
            <p className="mt-5 font-semibold text-navy-mute">{VISION_REF}</p>
          </div>
          <Nations className="mx-auto max-w-[34rem]" />
        </div>
      </section>

      <section className="look-blue gutter py-12 lg:py-16">
        <Stretch lines={PARTNER} height={0.13} />
        <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="lede max-w-lg font-semibold">
            Pray, give and help put teaching into hands and homes across the nations.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link to="/partner" className="btn-sun">
              Become a partner
            </Link>
            <Link to="/give" className="link">
              Give
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
