import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import PlayIcon from '../components/PlayIcon'
import MessageRow from '../components/MessageRow'
import Marked from '../components/Mark'
import Seo from '../components/Seo'
import { usePlayer } from '../lib/player'
import {
  audioUrl,
  downloadMessage,
  fetchMessage,
  SotmFeed,
  formatDate,
  formatDuration,
  toDisplayImageUrl,
  type ApiMessage,
} from '../lib/api'
import { SITE_URL } from '../data'

const FIGURES: Record<string, string | undefined> = {
  'Apostle Segun Obadje': '/images/cutouts/preaching-open-bible-l.webp',
  'Pastor Funke Obadje': '/images/pastor-funke-obadje.webp',
}

export default function MessageDetail() {
  const { id } = useParams()
  const location = useLocation()
  const passed = (location.state as { message?: ApiMessage } | null)?.message

  const [message, setMessage] = useState<ApiMessage | null>(passed && passed.id === id ? passed : null)
  const [loading, setLoading] = useState(!message)
  const [error, setError] = useState('')
  const [related, setRelated] = useState<ApiMessage[]>([])
  const player = usePlayer()
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useLayoutEffect(() => {
    document.documentElement.dataset.head = 'light'
  }, [])

  // Fetch (or refresh) the message for deep links and page reloads.
  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    fetchMessage(id, controller.signal)
      .then((m) => {
        setMessage(m)
        setError('')
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return
        // If we already have the message from navigation state, keep showing it.
        setMessage((current) => {
          if (!current) setError('This message could not be loaded. It may have been moved or removed.')
          return current
        })
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [id])

  // A few more messages to keep listening to.
  useEffect(() => {
    const controller = new AbortController()
    new SotmFeed()
      .next(5, controller.signal)
      .then((list) => setRelated(list.filter((m) => m.id !== id).slice(0, 4)))
      .catch(() => undefined)
    return () => controller.abort()
  }, [id])

  if (loading && !message) {
    return (
      <section className="gutter flex min-h-[70svh] items-center look-navy">
        <p className="h-mid animate-pulse">Loading message…</p>
      </section>
    )
  }

  if (!message) {
    return (
      <section className="gutter flex min-h-[70svh] flex-col items-start justify-center look-navy">
        <h1 className="h-big max-w-5xl">{error || 'Message not found.'}</h1>
        <Link to="/messages" className="btn-sun mt-7">
          See all messages
        </Link>
      </section>
    )
  }

  const canPlay = Boolean(audioUrl(message.downloadUrl))
  const playing = player.message?.id === message.id && player.playing
  const shareUrl = `${SITE_URL}/messages/${message.id}`
  const shareText = `${message.title}, ${message.speaker}`
  const meta = [message.category?.join(', '), formatDate(message.date), formatDuration(message.duration), message.size].filter(Boolean).join(', ')
  const collection = message.isSeries && message.seriesTitle
    ? message.seriesTitle
    : message.specialMeeting && message.specialMeetingName
      ? message.specialMeetingName
      : ''

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', shareUrl)
    }
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title: message.title, text: shareText, url: shareUrl })
    } catch {
      /* user closed the sheet, nothing to do */
    }
  }

  const onDownload = () => {
    setDownloading(true)
    try {
      downloadMessage(message)
    } finally {
      window.setTimeout(() => setDownloading(false), 1500)
    }
  }

  const image = toDisplayImageUrl(message.imageUrl ?? undefined)

  // The two hosts have their own photos. Guests get the plain page.
  const figure = FIGURES[(message.speaker ?? '').trim()]

  return (
    <>
      <Seo title={message.title} description={message.description || `${message.title} by ${message.speaker}`} />

      <article>
        <header className="relative isolate flex min-h-[70svh] flex-col justify-end overflow-hidden look-navy">
          {image ? (
            <>
              <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/75 to-navy/40" />
            </>
          ) : (
            <div className="absolute inset-0 -z-10 [--light:76%]" aria-hidden="true">
              <div className="blue-light" />
              {figure && <img src={figure} alt="" className="absolute bottom-0 right-[6%] hidden h-[86%] w-auto max-w-none lg:block" />}
            </div>
          )}
          <div className={`gutter pb-9 pt-24 lg:pb-14 ${figure && !image ? 'lg:max-w-[64%]' : ''}`}>
            <h1 className="detail-title font-bebas uppercase">{message.title}</h1>
            <div className="stage-foot">
              <p className="lede mt-4 font-semibold">
                {message.speaker}
                {collection && <span className="block text-sun">{collection}</span>}
              </p>
              {meta && <p className="mt-1 text-white/85">{meta}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-5">
                {canPlay && (
                  <button
                    type="button"
                    onClick={() => player.toggle(message)}
                    className="btn-sun w-full !min-h-[3.5rem] sm:w-auto"
                  >
                    <PlayIcon playing={playing} size={18} />
                    {playing ? 'Pause' : 'Listen now'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDownload}
                  disabled={downloading || !message.downloadUrl}
                  className={`${canPlay ? 'link' : 'btn-sun !min-h-[3.5rem]'} disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {downloading ? 'Starting download…' : canPlay ? 'Download' : 'Download message'}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  Share on WhatsApp
                </a>
                <a
                  href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  Post on X
                </a>
                <button type="button" onClick={copyLink} className="link">
                  {copied ? 'Link copied' : 'Copy link'}
                </button>
                {'share' in navigator && (
                  <button type="button" onClick={nativeShare} className="link">
                    More
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {message.description && (
          <div className="gutter look-page py-12">
            <p className="max-w-3xl font-news text-xl leading-relaxed">{message.description}</p>
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="look-page py-12 lg:py-16">
          <h2 className="gutter h-big draws">
            <Marked text="Keep *listening*" />
          </h2>
          <ul className="gutter mt-5 grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12">
            {related.map((m) => (
              <li key={m.id}>
                <MessageRow message={m} />
              </li>
            ))}
          </ul>
          <div className="gutter mt-8">
            <Link to="/messages" className="btn-navy">
              See all messages
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
