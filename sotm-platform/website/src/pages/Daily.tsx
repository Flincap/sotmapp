import Seo from '../components/Seo'
import PageHeader from '../components/PageHeader'
import NextBroadcast from '../components/NextBroadcast'
import Photo from '../components/Photo'
import VideoPlayer from '../components/VideoPlayer'
import { BIBLE_PLANS, LINKS, MORNING_DEW } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Daily() {
  return (
    <>
      <Seo
        title="Daily Word: Morning Dew and The Leverage"
        description="Pray with Apostle Segun Obadje on Morning Dew, Mondays to Fridays at 6:00am Nigerian time, and get The Leverage devotional free every day."
      />
      <PageHeader
        title="Daily Word"
        lede="Morning Dew, The Leverage devotional and Bible reading plans with Apostle Segun Obadje."
        photo={{ name: 'portrait-close', alt: 'Apostle Segun Obadje', position: 'object-[50%_22%]' }}
      />

      <section id="morning-dew" className="scroll-mt-16 bg-white">
        <div className="container-site grid gap-10 py-20 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-16">
          <div>
            <h2 className="text-4xl font-extrabold sm:text-5xl">Morning Dew</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink/80">
              A live prayer altar that has blessed thousands of people for over six years, with a family across Africa,
              Europe, North America, Asia and beyond.
            </p>
            <p className="mt-5 font-display text-lg font-semibold">{MORNING_DEW.scheduleLabel}</p>
            <NextBroadcast className="mt-2 text-ink/75 [&.text-gold-bright]:text-plum" />
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={LINKS.morningDewYouTube} {...external} className="btn-gold">
                Watch on YouTube
              </a>
              <a href={LINKS.morningDewMixlr} {...external} className="btn-outline">
                Listen on Mixlr
              </a>
            </div>
            <a
              href={LINKS.morningDewTestimonies}
              {...external}
              className="mt-6 inline-block font-display font-semibold text-plum underline underline-offset-4"
            >
              Read testimonies on Telegram
            </a>
          </div>
          <VideoPlayer
            playlistId={MORNING_DEW.playlistId}
            title="Morning Dew with Apostle Segun Obadje"
            label="Play the latest Morning Dew"
            photo="preaching-open-hand"
          />
        </div>
      </section>

      <section id="leverage" className="scroll-mt-16 bg-steel">
        <div className="grid lg:grid-cols-2">
          <Photo
            name="writing-smiling"
            alt="Apostle Segun Obadje writing at his desk"
            className="aspect-[4/3] h-full w-full object-cover object-[50%_70%] lg:aspect-[5/4]"
          />
          <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:max-w-[38rem] lg:py-20 lg:pl-16">
            <h2 className="text-4xl font-extrabold sm:text-5xl">The Leverage</h2>
            <p className="mt-5 text-lg leading-relaxed">
              Apostle Segun&rsquo;s daily devotional. Each day has a Bible passage, a short teaching, further reading
              and a confession to speak. Over 650,000 copies have been given out free.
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
        </div>
      </section>

      <section className="bg-parchment">
        <div className="container-site grid gap-10 py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div>
            <h2 className="text-4xl font-extrabold sm:text-5xl">Bible reading plans</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink/80">
              Read through a subject with Apostle Segun on the free YouVersion Bible App.
            </p>
            <a href={LINKS.bibleApp} {...external} className="btn-outline mt-8">
              Open his Bible App page
            </a>
          </div>
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {BIBLE_PLANS.map((plan) => (
              <li key={plan.url}>
                <a
                  href={plan.url}
                  {...external}
                  className="flex items-baseline justify-between gap-6 py-4 font-display text-xl font-bold hover:text-plum"
                >
                  {plan.title}
                  <span className="shrink-0 text-base font-semibold text-plum underline underline-offset-4">
                    Start plan
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ink text-parchment">
        <div className="container-site flex flex-col items-start gap-8 py-16 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold">Podcast</h2>
            <p className="mt-3 max-w-xl text-lg text-parchment/80">
              Listen to full teachings by Apostle Segun Obadje.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={LINKS.spotify} {...external} className="btn-gold">
              Spotify
            </a>
            <a href={LINKS.applePodcasts} {...external} className="btn-outline-light">
              Apple Podcasts
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
