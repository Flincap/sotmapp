import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import PageHeader from '../components/PageHeader'
import { LINKS, MINISTRY_INSTAGRAM, MORNING_DEW, PLATFORMS, upcomingEvents } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Events() {
  const events = upcomingEvents()
  const gatherings = PLATFORMS.filter((p) => p.category === 'Conferences & Events')

  return (
    <>
      <Seo
        title="Events"
        description="Meetings and conferences of SOTM, and how to invite Apostle Segun Obadje and Pastor Funke Obadje to your city."
      />

      <PageHeader
        title="Events"
        lede="Conferences, schools of ministry and visits with Apostle Segun and Pastor Funke Obadje."
        photo={{ name: 'preaching-with-notes', alt: 'Apostle Segun Obadje teaching from his notes', position: 'object-[40%_12%]' }}
      />

      <section className="bg-white">
        <div className="container-site py-16 lg:py-20">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Upcoming meetings</h2>
          {events.length > 0 ? (
            <ul className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
              {events.map((event) => (
                <li key={`${event.title}-${event.isoDate}`} className="grid gap-1 py-7 md:grid-cols-[14rem_1fr] md:gap-8">
                  <p className="font-display text-lg font-semibold text-plum">{event.dateLabel}</p>
                  <div>
                    <h3 className="text-2xl font-bold leading-snug">{event.title}</h3>
                    <p className="mt-2 text-ink/75">
                      {event.venue}, {event.city}. Hosted by {event.host}.
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6">
              <p className="max-w-2xl text-lg text-ink/80">
                The next dates will be listed here once they are confirmed. Follow SOTM on Instagram for news, and join
                Apostle Segun live on Morning Dew, {MORNING_DEW.scheduleLabel}.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={MINISTRY_INSTAGRAM} {...external} className="btn-ink">
                  Follow on Instagram
                </a>
                <a href={LINKS.morningDewYouTube} {...external} className="btn-outline">
                  Join Morning Dew
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-parchment">
        <div className="container-site py-16 lg:py-20">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Our conferences</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {gatherings.map((g) => (
              <li key={g.name} className="border-t-[3px] border-gold pt-5">
                <h3 className="text-2xl font-bold leading-snug">{g.name}</h3>
                <p className="mt-3 text-lg text-ink/80">{g.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ink text-parchment">
        <div className="container-site flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
          <div>
            <h2 className="max-w-xl text-3xl font-extrabold">Invite Apostle Segun or Pastor Funke to your city</h2>
            <p className="mt-4 max-w-xl text-lg text-parchment/80">
              Churches, conferences and campus fellowships host SOTM meetings. Send an invitation and the team will
              follow up with hosting guidelines.
            </p>
          </div>
          <Link to="/contact" className="btn-gold shrink-0">
            Send an invitation
          </Link>
        </div>
      </section>
    </>
  )
}
