import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Seo from '../components/Seo'
import Marked from '../components/Mark'
import PlayIcon from '../components/PlayIcon'
import MessageRow from '../components/MessageRow'
import Stage from '../components/Stage'
import TeachingSeriesList from '../components/TeachingSeriesList'
import {
  DOSSOM,
  HOST_NAMES,
  PENDING_YEAR,
  SotmFeed,
  audioUrl,
  fetchCategories,
  yearOptions,
  type ApiMessage,
  type MessageFilters,
} from '../lib/api'
import { clock, unfinished, usePlayer } from '../lib/player'

const ALL = ''

/** What people can choose from: our two pastors, and DOSSOM. */
const CHOICES = [
  { name: HOST_NAMES[0], picture: '/images/faces/apostle-segun-obadje.webp', fit: 'object-cover' },
  { name: HOST_NAMES[1], picture: '/images/faces/pastor-funke-obadje.webp', fit: 'object-cover' },
  { name: DOSSOM, label: 'DOSSOM Ministrations', picture: '/images/sotm-mark-white.png', fit: 'object-contain p-1.5' },
]

/** Library categories that are not topics. Pending Year is in the year list, and
    the two sessions sort the other ministers on the GLT website. */
const NOT_TOPICS = ['Pending Year', 'Word Sessions', 'Seminar Sessions']

/** Filters live in the address, so Back returns to the same list and a filtered
    list can be shared, e.g. /messages?category=Faith. */
const fromUrl = (name: string) => (new URLSearchParams(window.location.search).get(name) ?? ALL).slice(0, 120)

export default function Messages() {
  const [messages, setMessages] = useState<ApiMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [canLoadMore, setCanLoadMore] = useState(false)
  const feedRef = useRef<SotmFeed | null>(null)

  const [search, setSearch] = useState(() => fromUrl('search'))
  const [year, setYear] = useState(() => fromUrl('year'))
  const [from, setFrom] = useState(() => {
    const asked = fromUrl('speaker') || fromUrl('specialMeetingName')
    return CHOICES.some((c) => c.name === asked) ? asked : ALL
  })
  const [category, setCategory] = useState(() => fromUrl('category'))

  const player = usePlayer()
  const [resume] = useState(unfinished)
  const [picking, setPicking] = useState(false)

  const [categories, setCategories] = useState<string[]>([])

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number>()

  const filters: MessageFilters = useMemo(
    () => ({
      search: search.trim() || undefined,
      year: year || undefined,
      speaker: from && from !== DOSSOM ? from : undefined,
      specialMeetingName: from === DOSSOM ? DOSSOM : undefined,
      category: category || undefined,
    }),
    [search, year, from, category],
  )

  const load = useCallback(
    async (activeFilters: MessageFilters, append: boolean) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      if (append) setLoadingMore(true)
      else setLoading(true)
      setError('')

      try {
        const feed = append && feedRef.current ? feedRef.current : new SotmFeed(activeFilters)
        const found = await feed.next(20, controller.signal)
        if (controller.signal.aborted) return
        feedRef.current = feed
        setMessages((prev) => (append ? [...prev, ...found] : found))
        setCanLoadMore(!feed.done)
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setError('The message library did not load. Try again, or watch on YouTube below.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [],
  )

  // Initial load + reload when filters change (search is debounced).
  useEffect(() => {
    window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(
      () => {
        const params = new URLSearchParams()
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params.set(key, value)
        })
        const query = params.toString()
        window.history.replaceState(window.history.state, '', query ? `/messages?${query}` : '/messages')
        void load(filters, false)
      },
      filters.search ? 450 : 0,
    )
    return () => window.clearTimeout(debounceRef.current)
  }, [filters, load])

  // Filter options, public endpoints, silent fallback if unavailable.
  useEffect(() => {
    const controller = new AbortController()
    fetchCategories(controller.signal)
      .then((list) => setCategories(list.map((c) => c.name).filter(Boolean)))
      .catch(() => undefined)
    return () => controller.abort()
  }, [])

  /** Plays a surprise message from whatever is being shown. */
  const pickOne = async () => {
    if (!feedRef.current) return
    setPicking(true)
    try {
      const choices = (await feedRef.current.randomPage()).filter((m) => audioUrl(m.downloadUrl) && m.id !== player.message?.id)
      const choice = choices[Math.floor(Math.random() * choices.length)]
      if (choice) player.toggle(choice)
    } catch {
      /* they can tap again */
    } finally {
      setPicking(false)
    }
  }

  const topics = categories.filter((c) => !NOT_TOPICS.includes(c))

  const clearFilters = () => {
    setSearch('')
    setYear(ALL)
    setFrom(ALL)
    setCategory(ALL)
  }

  const hasActiveFilters = Boolean(search.trim() || year || from || category)

  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap py-2.5 font-bold transition-colors ${
      active ? 'text-navy underline decoration-sun decoration-[5px] underline-offset-[7px]' : 'text-navy-mute hover:text-navy'
    }`
  const select =
    'h-12 min-w-0 flex-1 cursor-pointer truncate border-0 bg-white pl-3 pr-1 font-bold text-navy lg:w-52 lg:flex-none'

  return (
    <>
      <Seo
        title="Messages"
        description="Listen to and download teaching messages from Apostle Segun Obadje and Pastor Funke Obadje on New Creation realities, healing, faith and the supernatural."
      />

      <Stage
        look="navy"
        size="compact"
        lines={['Messages']}
        cutout={{ name: 'preaching-open-bible', alt: 'Apostle Segun Obadje teaching with his Bible open' }}
      />

      <section className="look-page pb-12 lg:pb-16">
        <form role="search" aria-label="Search messages" onSubmit={(e) => e.preventDefault()}>
          <div className="gutter flex gap-2 pt-4 lg:pt-7">
            <div className="search-box flex h-12 min-w-0 flex-1 items-center bg-white">
              <label htmlFor="msg-search" className="flex h-full items-center pl-3.5 pr-2.5 text-navy sm:pl-4">
                <span className="sr-only">Search by title</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <circle cx="8.5" cy="8.5" r="6" />
                  <path d="m13.2 13.2 4.8 4.8" />
                </svg>
              </label>
              <input
                id="msg-search"
                type="search"
                enterKeyHint="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title"
                className="h-full w-full min-w-0 appearance-none border-0 bg-transparent pr-4 text-base font-semibold text-navy placeholder:font-medium placeholder:text-navy-mute"
              />
            </div>
            <label htmlFor="msg-year" className="sr-only">
              Year
            </label>
            <select id="msg-year" value={year} onChange={(e) => setYear(e.target.value)} className={`${select} !w-[8.75rem] !flex-none sm:!w-44`}>
              <option value={ALL}>All years</option>
              {yearOptions().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
              <option value={PENDING_YEAR}>Pending Year</option>
            </select>
          </div>

          <div role="group" aria-label="Whose messages" className="gutter mt-2 grid grid-cols-2 gap-2 lg:grid-cols-3">
            {CHOICES.map(({ name, label, picture, fit }) => {
              const on = from === name
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFrom(on ? ALL : name)}
                  className={`flex min-w-0 items-center gap-2 p-2 text-left transition-colors last:col-span-2 sm:gap-3.5 lg:last:col-span-1 ${on ? 'look-sun' : 'look-navy'}`}
                >
                  <img src={picture} alt="" width={56} height={56} className={`h-10 w-10 shrink-0 rounded-full bg-sharp sm:h-14 sm:w-14 ${fit}`} />
                  <span className={`min-w-0 text-[0.9375rem] font-bold leading-tight sm:text-lg ${on ? '' : 'text-sun'}`}>{label ?? name}</span>
                </button>
              )
            })}
          </div>

          {topics.length > 0 && (
            <div
              role="group"
              aria-label="Category"
              className="gutter no-bar flex gap-x-6 overflow-x-auto pt-2 lg:flex-wrap"
            >
              <button type="button" aria-pressed={!category} onClick={() => setCategory(ALL)} className={chip(!category)}>
                Everything
              </button>
              {topics.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={(e) => {
                    setCategory(c)
                    e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
                  }}
                  className={chip(category === c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="gutter flex min-h-11 items-center justify-between gap-4 pt-1">
            <p className="text-sm font-semibold text-navy-mute" aria-live="polite">
              {loading && 'Loading the library…'}
              {!loading && !error && (
                <span className="sr-only">{messages.length === 0 ? 'No messages' : `Showing ${messages.length} messages`}</span>
              )}
              {hasActiveFilters && !loading && (
                <button type="button" onClick={clearFilters} className="link !text-sm text-navy">
                  Clear
                </button>
              )}
            </p>
            <button
              type="button"
              onClick={() => void pickOne()}
              disabled={loading || picking || messages.length === 0}
              className="flex min-h-11 shrink-0 items-center gap-2 font-bold underline decoration-sun decoration-[3px] underline-offset-[6px] disabled:opacity-50"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={picking ? 'animate-pulse' : ''}
              >
                <path d="M2 5.5h3.2c4.6 0 5 9 9.6 9H18M2 14.5h3.2c1.5 0 2.5-1 3.3-2.3M11.5 7.8c.8-1.3 1.8-2.3 3.3-2.3H18M15.5 3 18 5.5 15.5 8M15.5 12l2.5 2.5-2.5 2.5" />
              </svg>
              Pick one for me
            </button>
          </div>
        </form>

        {resume && !player.message && !hasActiveFilters && (
          <div className="gutter mt-2">
            <button
              type="button"
              onClick={() => player.toggle(resume.message)}
              className="look-navy group flex w-full items-center gap-4 p-3 text-left sm:px-4"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sun text-navy transition-transform group-hover:scale-110">
                <PlayIcon playing={false} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-sun">Continue from {clock(resume.seconds)}</span>
                <span className="block truncate font-bold">{resume.message.title}</span>
              </span>
            </button>
          </div>
        )}

        {error && !loading && (
          <div className="gutter py-10">
            <p className="h-mid max-w-3xl">{error}</p>
            <button type="button" className="btn-navy mt-8" onClick={() => void load(filters, false)}>
              Try again
            </button>
          </div>
        )}

        {loading && (
          <ul className="gutter mt-2 grid animate-pulse lg:grid-cols-2 lg:gap-x-12" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i} className="py-4">
                <div className="h-5 bg-navy/10" style={{ width: `${70 - ((i * 17) % 35)}%` }} />
                <div className="mt-2 h-4 w-48 bg-navy/10" />
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && messages.length === 0 && (
          <div className="gutter py-10">
            <p className="h-mid">No messages match that yet.</p>
            <button type="button" className="btn-navy mt-8" onClick={clearFilters}>
              Show every message
            </button>
          </div>
        )}

        {!loading && !error && messages.length > 0 && (
          <>
            <ul className="gutter mt-2 grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12">
              {messages.map((m) => (
                <li key={m.id}>
                  <MessageRow message={m} />
                </li>
              ))}
            </ul>
            {canLoadMore && (
              <div className="gutter mt-5">
                <button
                  type="button"
                  className="btn-navy w-full sm:w-auto"
                  disabled={loadingMore}
                  onClick={() => void load(filters, true)}
                >
                  {loadingMore ? 'Loading…' : 'Load more messages'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="look-page pt-20">
        <h2 className="gutter h-big draws mb-6">
          <Marked text="Watch the *series*" />
        </h2>
        <TeachingSeriesList />
      </section>
    </>
  )
}
