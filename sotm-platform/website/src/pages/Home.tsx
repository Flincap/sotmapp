import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import BookCover from '../components/BookCover'
import MessageCard from '../components/MessageCard'
import NextBroadcast from '../components/NextBroadcast'
import Photo from '../components/Photo'
import TeachingSeriesList from '../components/TeachingSeriesList'
import VideoPlayer from '../components/VideoPlayer'
import { fetchFeatured, fetchMessages, type ApiMessage } from '../lib/api'
import { BOOKS, LINKS, MORNING_DEW, SITE_DESCRIPTION, VISION, VISION_REF, upcomingEvents } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Home() {
  const events = upcomingEvents().slice(0, 3)
  const shelf = BOOKS.slice(0, 6)

  // Featured messages from the sermon library, or the latest uploads if none
  // are marked as featured. If the library is offline the section stays hidden.
  const [latest, setLatest] = useState<ApiMessage[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetchFeatured(controller.signal)
      .then((featured) => {
        if (featured.length > 0) {
          setLatest(featured.slice(0, 3))
          return null
        }
        return fetchMessages(1, {}, { field: 'date', order: 'desc' }, controller.signal)
      })
      .then((page) => {
        if (page) setLatest(page.data.slice(0, 3))
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [])

  return (
    <>
      <Seo title="Teaching New Creation Realities" description={SITE_DESCRIPTION} />

      {/* Hero */}
      <section className="hero-steel relative overflow-hidden text-ink">
        <picture>
          <source
            media="(min-width: 1024px)"
            srcSet="/images/photos/hero-wide-1400.webp 1400w, /images/photos/hero-wide-2400.webp 2400w"
            sizes="100vw"
          />
          <img
            src="/images/photos/segun-and-funke-obadje-800.webp"
            srcSet="/images/photos/segun-and-funke-obadje-800.webp 800w, /images/photos/segun-and-funke-obadje-1600.webp 1600w"
            sizes="100vw"
            alt="Apostle Segun Obadje and Pastor Funke Obadje"
            width={800}
            height={1000}
            {...({ fetchpriority: 'high' } as Record<string, string>)}
            className="aspect-[1/1.02] w-full object-cover object-[50%_16%] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:object-[100%_10%]"
          />
        </picture>
        <div className="hero-frame container-site relative flex flex-col justify-center py-10 sm:py-14 lg:py-12">
          <div className="lg:w-[47%]">
            <p className="font-display text-lg font-semibold">
              Apostle Segun and Pastor Funke Obadje
              <span className="blade" aria-hidden="true" />
            </p>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[clamp(2.9rem,4.7vw,4.9rem)]">
              Teaching New Creation realities with simplicity and clarity.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed sm:text-xl">
              For over two decades we have preached the glorious Gospel of Christ across Nigeria and the nations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#morning-dew" className="btn-ink">
                Join Morning Dew
              </a>
              <Link to="/messages" className="btn-outline">
                Listen to messages
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Apostle Segun */}
      <section className="bg-white">
        <div className="grid lg:grid-cols-2">
          <Photo
            name="portrait-wide"
            alt="Apostle Segun Obadje smiling"
            className="aspect-[5/4] h-full w-full object-cover object-[80%_40%]"
          />
          <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:max-w-[40rem] lg:py-20 lg:pl-16">
            <h2 className="text-3xl font-extrabold leading-tight sm:text-[2.75rem]">
              Apostle Segun Obadje
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/80">
              He is the President of SOTM and the Set-Man of God&rsquo;s Love Tabernacle (GLT) Church
              Worldwide. Through his ministry God has established churches in Nigeria, Ghana, the United Kingdom, the
              United States and Canada.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-ink/80">
              He is a builder by profession with a Ph.D. in Building Structures, and he left his lecturing work at
              Obafemi Awolowo University to answer God&rsquo;s call into full-time ministry.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/about" className="btn-ink">
                Read more about them
              </Link>
              <a href={LINKS.glt} {...external} className="btn-outline">
                Visit GLT Church
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Morning Dew */}
      <section id="morning-dew" className="scroll-mt-16 bg-ink text-parchment">
        <div className="container-site grid gap-10 py-20 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-16 lg:py-24">
          <div>
            <h2 className="text-5xl font-extrabold sm:text-6xl">Morning Dew</h2>
            <span className="blade !mt-5 !w-24" aria-hidden="true" />
            <p className="mt-6 text-xl leading-relaxed text-parchment/85">
              &ldquo;Rain is seasonal, but the dew of the morning is constant.&rdquo; Pray live
              with Apostle Segun Obadje every weekday morning.
            </p>
            <p className="mt-6 font-display text-lg font-semibold">{MORNING_DEW.scheduleLabel}</p>
            <NextBroadcast className="mt-2 text-parchment/75" />
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={LINKS.morningDewYouTube} {...external} className="btn-gold">
                Watch on YouTube
              </a>
              <a href={LINKS.morningDewMixlr} {...external} className="btn-outline-light">
                Listen on Mixlr
              </a>
            </div>
          </div>
          <VideoPlayer
            playlistId={MORNING_DEW.playlistId}
            title="Morning Dew with Apostle Segun Obadje"
            label="Play the latest Morning Dew"
            photo="preaching-open-hand"
          />
        </div>
      </section>

      {/* Books */}
      <section className="bg-parchment">
        <div className="container-site py-20 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="text-4xl font-extrabold sm:text-5xl">Books</h2>
              <p className="mt-3 max-w-xl text-lg text-ink/80">
                {BOOKS.length} titles by Apostle Segun and Pastor Funke Obadje, in print and as e-books.
              </p>
            </div>
            <Link to="/books" className="btn-outline">
              See all {BOOKS.length} books
            </Link>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
            {shelf.map((book) => (
              <li key={book.title} className="flex flex-col">
                <a href={book.formats[0].url} {...external} className="group flex flex-1 flex-col">
                  <BookCover book={book} className="h-64 sm:h-72 lg:h-60" />
                  <h3 className="mt-5 text-lg font-bold leading-snug group-hover:text-plum">{book.title}</h3>
                  <span className="mt-auto pt-3 font-display font-semibold text-plum underline underline-offset-4">
                    Buy this book
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The Leverage */}
      <section className="bg-steel">
        <div className="grid lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center px-5 py-14 sm:px-8 lg:order-1 lg:ml-auto lg:max-w-[38rem] lg:py-20 lg:pr-16">
            <h2 className="text-4xl font-extrabold leading-tight sm:text-5xl">
              The Leverage daily devotional
            </h2>
            <p className="mt-6 text-lg leading-relaxed">
              A Bible passage, a short teaching and a confession to speak over your day. Over 650,000 copies have been
              given out free, and you can get it daily on your phone.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={LINKS.leverageWhatsApp} {...external} className="btn-ink">
                Get it on WhatsApp
              </a>
              <a href={LINKS.leverageTelegram} {...external} className="btn-outline">
                Get it on Telegram
              </a>
            </div>
          </div>
          <Photo
            name="writing"
            alt="Apostle Segun Obadje writing at his desk"
            className="order-1 aspect-[4/3] h-full w-full object-cover object-[50%_70%] lg:order-2 lg:aspect-[5/4]"
          />
        </div>
      </section>

      {/* Messages */}
      <section className="bg-white">
        <div className="container-site py-20 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-4xl font-extrabold sm:text-5xl">Messages</h2>
            <Link to="/messages" className="btn-outline">
              See all messages
            </Link>
          </div>
          {latest.length > 0 && (
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((m) => (
                <li key={m._id}>
                  <MessageCard message={m} />
                </li>
              ))}
            </ul>
          )}
          <TeachingSeriesList />
        </div>
      </section>

      {/* Meetings show only when a confirmed date is in data.ts */}
      {events.length > 0 && (
        <section className="bg-parchment">
          <div className="container-site py-20">
            <h2 className="text-4xl font-extrabold">Upcoming meetings</h2>
            <ul className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
              {events.map((event) => (
                <li key={`${event.title}-${event.isoDate}`} className="grid gap-1 py-6 md:grid-cols-[14rem_1fr] md:gap-8">
                  <p className="font-display text-lg font-semibold text-plum">{event.dateLabel}</p>
                  <div>
                    <h3 className="text-2xl font-bold">{event.title}</h3>
                    <p className="mt-1 text-ink/75">
                      {event.venue}, {event.city}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/events" className="btn-outline mt-8">
              See all events
            </Link>
          </div>
        </section>
      )}

      {/* Vision and partnership */}
      <section className="bg-plum-deep text-parchment">
        <div className="container-site grid gap-12 py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:py-24">
          <div>
            <h2 className="text-3xl font-extrabold">Our vision</h2>
            <p className="mt-4 text-xl leading-relaxed sm:text-2xl">{VISION}</p>
            <p className="mt-4 text-parchment/75">{VISION_REF}</p>
          </div>
          <div className="lg:border-l lg:border-parchment/20 lg:pl-12">
            <h2 className="text-3xl font-extrabold">Partner with us</h2>
            <p className="mt-4 text-lg leading-relaxed text-parchment/85">
              Partners pray, give and help put teaching into hands and homes across the nations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/partner" className="btn-gold">
                Become a partner
              </Link>
              <Link to="/give" className="btn-outline-light">
                Give
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
