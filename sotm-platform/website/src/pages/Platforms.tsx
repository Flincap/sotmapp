import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import PageHeader from '../components/PageHeader'
import { PLATFORMS } from '../data'

const CATEGORIES = ['Conferences & Events', 'Schools & Mentoring', 'Online Programs', 'Outreach'] as const

export default function Platforms() {
  return (
    <>
      <Seo
        title="Ministry Platforms"
        description="Conferences, schools of ministry, mentoring programmes, daily online broadcasts and outreaches of Segun Obadje Teaching Ministries."
      />

      <PageHeader
        title="Ministry platforms"
        lede="The conferences, schools, broadcasts and outreaches of SOTM."
        photo={{ name: 'preaching-open-hand', alt: 'Apostle Segun Obadje preaching', position: 'object-[50%_15%]' }}
      />

      <div className="bg-parchment">
        <div className="container-site space-y-16 py-16">
          {CATEGORIES.map((category) => {
            const items = PLATFORMS.filter((p) => p.category === category)
            return (
              <section key={category} aria-label={category}>
                <h2 className="text-3xl font-extrabold">{category}</h2>
                <ul className="mt-6 grid gap-x-12 gap-y-9 md:grid-cols-2">
                  {items.map((platform, i) => (
                    <Reveal as="li" key={platform.name} delay={(i % 2) as 0 | 1} className="border-t border-ink/20 pt-5">
                      <h3 className="text-xl font-bold leading-snug">{platform.name}</h3>
                      <p className="mt-3 text-ink/80">{platform.description}</p>
                      {platform.links && platform.links.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                          {platform.links.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-display font-semibold text-plum underline underline-offset-4"
                            >
                              {link.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </Reveal>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
