import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import PageHeader from '../components/PageHeader'
import { GIVING, LINKS, ZELLE_PAYPAL_EMAIL } from '../data'

export default function Give() {
  return (
    <>
      <Seo
        title="Give"
        description="Sow into the work of Segun Obadje Teaching Ministries. Giving details for Naira, Dollars and Pounds, plus Zelle and PayPal."
      />

      <PageHeader
        title="Give"
        lede="Thank you for giving to the work of the ministry."
        photo={{ name: 'portrait-grey-suit', alt: 'Apostle Segun Obadje', position: 'object-[50%_12%]' }}
      />

      {/* Online giving */}
      <section className="bg-parchment">
        <div className="container-site py-14">
          {LINKS.onlineGiving ? (
            <Reveal className="flex flex-col items-start justify-between gap-6 rounded-sm bg-ink p-10 text-parchment md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-extrabold">Give online</h2>
                <p className="mt-2 text-lg text-parchment/80">This opens the ministry&rsquo;s giving page on Paystack.</p>
              </div>
              <a href={LINKS.onlineGiving} target="_blank" rel="noopener noreferrer" className="btn-gold">
                Give on Paystack
              </a>
            </Reveal>
          ) : null}

          {/* Bank details */}
          <Reveal className={LINKS.onlineGiving ? 'mt-12' : ''}>
            <h2 className="text-3xl font-extrabold">Bank transfer</h2>
          </Reveal>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {GIVING.map((account, i) => (
              <Reveal as="li" key={`${account.bank}-${account.accountNumber}`} delay={(i % 2) as 0 | 1} className="card p-7">
                <p className="eyebrow">{account.currency}</p>
                <h3 className="mt-3 text-xl font-bold">{account.bank}</h3>
                <dl className="mt-4 space-y-2 text-lg">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-mute">Account name</dt>
                    <dd className="font-bold">{account.accountName}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ink-mute">Account number</dt>
                    <dd className="font-bold tabular-nums">{account.accountNumber}</dd>
                  </div>
                </dl>
                {account.extra && <p className="mt-3 text-ink/70">{account.extra}</p>}
              </Reveal>
            ))}
          </ul>

          {/* Zelle & PayPal */}
          <Reveal className="card mt-6 flex flex-col items-start justify-between gap-4 p-7 md:flex-row md:items-center">
            <div>
              <p className="eyebrow">Zelle & PayPal</p>
              <p className="mt-2 text-lg">
                Send to <span className="font-bold">{ZELLE_PAYPAL_EMAIL}</span>
              </p>
            </div>
            <p className="text-ink-mute">Reference: SOTM Partnership</p>
          </Reveal>

          <Reveal className="mt-12 max-w-2xl">
            <p className="text-lg text-ink/80">
              &ldquo;Not because I desire a gift: but I desire fruit that may abound to your account.&rdquo;
            </p>
            <p className="mt-2 font-display text-sm font-semibold text-ink-mute">
              Philippians 4:17
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
