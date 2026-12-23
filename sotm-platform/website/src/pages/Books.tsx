import Seo from '../components/Seo'
import BookCover from '../components/BookCover'
import PageHeader from '../components/PageHeader'
import { BOOKS, DOWNLOADS, LINKS } from '../data'

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function Books() {
  return (
    <>
      <Seo
        title="Books"
        description="Books by Apostle Segun Obadje and Pastor Funke Obadje in paperback, hardcover and e-book, including The Power of the Blessing, ZOE and Realities of the New Man in Christ."
      />

      <PageHeader
        title="Books"
        lede="Choose a book and a format to buy from the SOTM bookstore."
        photo={{ name: 'writing-smiling', alt: 'Apostle Segun Obadje writing at his desk', position: 'object-[50%_65%]' }}
      />

      <section className="bg-parchment">
        <div className="container-site py-16 lg:py-20">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-10">
            {BOOKS.map((book) => (
              <li key={book.title} className="flex flex-col">
                <a href={book.formats[0].url} {...external} aria-label={`Buy ${book.title}`}>
                  <BookCover book={book} className="h-60 sm:h-80" />
                </a>
                <h2 className="mt-5 text-lg font-bold leading-snug sm:text-xl">{book.title}</h2>
                <p className="mt-1 text-ink-mute">{book.author}</p>
                <p className="mt-2 text-ink/80">{book.blurb}</p>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4">
                  {book.formats.map((format) => (
                    <a
                      key={format.url}
                      href={format.url}
                      {...external}
                      aria-label={`Buy ${book.title}, ${format.label}`}
                      className="py-1 font-display font-semibold text-plum underline underline-offset-4 hover:text-plum-deep"
                    >
                      {format.label}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ink text-parchment">
        <div className="container-site flex flex-col items-start gap-8 py-16 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold">Other ways to buy</h2>
            <p className="mt-3 max-w-xl text-lg text-parchment/80">
              Outside Nigeria, order on Amazon. For e-books you can also use Selar, and for paperbacks you can chat with
              the bookstore on WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={LINKS.bookstore} {...external} className="btn-gold">
              Visit the bookstore
            </a>
            <a href={LINKS.booksAmazon} {...external} className="btn-outline-light">
              Amazon
            </a>
            <a href={LINKS.booksSelar} {...external} className="btn-outline-light">
              Selar
            </a>
            <a href={LINKS.booksWhatsApp} {...external} className="btn-outline-light">
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {DOWNLOADS.length > 0 && (
        <section className="bg-white">
          <div className="container-site py-16">
            <h2 className="text-3xl font-extrabold">Free study notes</h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {DOWNLOADS.map((d) => (
                <li key={d.title} className="card flex items-start justify-between gap-6 p-7">
                  <div>
                    <h3 className="text-xl font-bold">{d.title}</h3>
                    <p className="mt-2 text-ink/75">{d.description}</p>
                  </div>
                  <a href={d.fileUrl} download className="btn-ink shrink-0 !px-4 !py-2">
                    Download
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
