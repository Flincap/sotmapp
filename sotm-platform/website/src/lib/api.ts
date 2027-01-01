/* =========================================================================
   SERMON LIBRARY API CLIENT
   Talks to the glt-sermon-lib NestJS backend. The base URL is configurable
   via VITE_API_URL (see .env.example) and falls back to the deployed
   App Runner instance so the site works out of the box.
   ========================================================================= */

export const API_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  'https://sotm-api.vercel.app' // set VITE_API_URL in Vercel to your real API URL

/* ---------- Types (mirror the backend Message schema) ---------- */

export interface ApiMessage {
  id: string
  title: string
  speaker: string
  size?: string
  downloadUrl: string
  imageUrl?: string | null
  date: string
  category: string[]
  isSeries: boolean
  seriesTitle?: string
  specialMeeting: boolean
  specialMeetingName?: string
  description?: string
  duration?: number
  featured?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface MessagesPage {
  data: ApiMessage[]
  totalMessages: number
  currentPage: number
  limit: number
  totalPages: number
}

export interface MessageFilters {
  year?: string
  speaker?: string
  category?: string
  specialMeetingName?: string
  search?: string
}

/* ---------- Fetch helpers ---------- */

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export async function fetchMessages(
  page: number,
  filters: MessageFilters = {},
  sort: { field: string; order: 'asc' | 'desc' } = { field: 'date', order: 'desc' },
  signal?: AbortSignal,
): Promise<MessagesPage> {
  const params = new URLSearchParams({
    page: String(page),
    sortField: sort.field,
    sortOrder: sort.order,
  })
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  return getJson<MessagesPage>(`/messages?${params.toString()}`, signal)
}

/* ---------- What SOTM shows ----------
   The library is shared with the GLT Church website, which shows every message.
   SOTM shows only these: our two pastors, and everything from DOSSOM. */

export const HOST_NAMES = ['Apostle Segun Obadje', 'Pastor Funke Obadje']
export const DOSSOM = 'DOSSOM'

const SOTM_SOURCES: MessageFilters[] = [
  ...HOST_NAMES.map((speaker) => ({ speaker })),
  { specialMeetingName: DOSSOM },
]

export const isSotmMessage = (m: ApiMessage): boolean =>
  HOST_NAMES.includes(m.speaker) || Boolean(m.specialMeetingName?.includes(DOSSOM))

interface Source {
  filters: MessageFilters
  page: number
  totalPages: number
  waiting: ApiMessage[]
}

/** Reads the SOTM messages newest first. The library can only be asked for one
    minister or one meeting at a time, so this asks for each and joins the
    answers by date, leaving out repeats. */
export class SotmFeed {
  private sources: Source[]
  private seen = new Set<string>()

  constructor(filters: MessageFilters = {}) {
    const chosen = filters.speaker || filters.specialMeetingName ? [{}] : SOTM_SOURCES
    this.sources = chosen.map((s) => ({ filters: { ...filters, ...s }, page: 0, totalPages: 1, waiting: [] }))
  }

  private async refill(signal?: AbortSignal): Promise<void> {
    await Promise.all(
      this.sources
        .filter((s) => !s.waiting.length && s.page < s.totalPages)
        .map(async (s) => {
          const res = await fetchMessages(s.page + 1, s.filters, undefined, signal)
          s.page += 1
          s.totalPages = res.totalPages
          s.waiting = res.data.filter((m) => !this.seen.has(m.id))
        }),
    )
  }

  get done(): boolean {
    return this.sources.every((s) => s.page >= s.totalPages && !s.waiting.some((m) => !this.seen.has(m.id)))
  }

  /** The next messages, newest first. Fewer than asked for means the end. */
  async next(count = 20, signal?: AbortSignal): Promise<ApiMessage[]> {
    const out: ApiMessage[] = []
    while (out.length < count) {
      // Every source must have its next message ready before dates are compared.
      while (this.sources.some((s) => !s.waiting.length && s.page < s.totalPages)) await this.refill(signal)
      const ready = this.sources.filter((s) => s.waiting.length)
      if (!ready.length) break
      const newest = ready.reduce((a, b) => (b.waiting[0].date > a.waiting[0].date ? b : a))
      const message = newest.waiting.shift()!
      if (this.seen.has(message.id)) continue
      this.seen.add(message.id)
      out.push(message)
    }
    return out
  }

  /** A page taken at random from everything this feed covers. */
  async randomPage(): Promise<ApiMessage[]> {
    const pages = this.sources.flatMap((s) =>
      s.page ? Array.from({ length: s.totalPages }, (_, i) => ({ filters: s.filters, page: i + 1 })) : [],
    )
    const pick = pages[Math.floor(Math.random() * pages.length)]
    return pick ? (await fetchMessages(pick.page, pick.filters)).data : []
  }
}

export async function fetchFeatured(signal?: AbortSignal): Promise<ApiMessage[]> {
  return getJson<ApiMessage[]>('/messages/featured', signal)
}

/** Public single-message lookup. Requires the backend fix that removes the
    JWT guard from GET /messages/:id (included in this repo's api/ folder).
    Callers should catch and fall back gracefully while an older backend
    build is still deployed. */
export async function fetchMessage(id: string, signal?: AbortSignal): Promise<ApiMessage> {
  return getJson<ApiMessage>(`/messages/${encodeURIComponent(id)}`, signal)
}

export interface CategoryOption {
  id: string
  name: string
  messageCount?: number
}

/** GET /categories is public on the backend. */
export async function fetchCategories(signal?: AbortSignal): Promise<CategoryOption[]> {
  return getJson<CategoryOption[]>('/categories', signal)
}

export interface SpeakerOption {
  id: string
  name: string
  messageCount?: number
}

/** GET /speakers becomes public with the backend fix in api/. Falls back to a
    curated list against older deployments. */
export async function fetchSpeakers(signal?: AbortSignal): Promise<SpeakerOption[]> {
  return getJson<SpeakerOption[]>('/speakers', signal)
}

export const FALLBACK_SPEAKERS = [
  'Apostle Segun Obadje',
  'Pastor Funke Obadje',
  'Pastor Poju Oyemade',
  'Bishop Francis Wale Oke',
  'Pastor Ose Imiemohon',
]

/* ---------- Download URL handling ----------
   Messages are hosted on OneDrive (and legacy files on Cloudinary).

   IMPORTANT (2024+): Microsoft disabled anonymous direct-download conversion
   for personal OneDrive share links (1drv.ms / onedrive.live.com). There is
   no reliable client-side workaround, so for those links we open the share
   page in a new tab, OneDrive shows its own Download button there.
   OneDrive for Business / SharePoint links still support true one-click
   downloads via the download=1 flag, as do Cloudinary and any plain file
   URLs. */

/** Personal OneDrive links can no longer be converted to direct downloads. */
export function isPersonalOneDrive(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    return host === '1drv.ms' || host.endsWith('onedrive.live.com')
  } catch {
    return false
  }
}

/**
 * Turns a share/preview link into a direct-download link where the host
 * still supports it. Personal OneDrive links are returned unchanged (the
 * caller should open them in a new tab instead).
 */
export function toDirectDownloadUrl(rawUrl: string): string {
  if (!rawUrl) return rawUrl
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    return rawUrl
  }

  const host = url.hostname.toLowerCase()

  // SharePoint / OneDrive for Business, still supports direct download
  if (host.endsWith('.sharepoint.com')) {
    url.searchParams.set('download', '1')
    return url.toString()
  }

  // Cloudinary
  if (host.endsWith('cloudinary.com') && url.pathname.includes('/upload/')) {
    url.pathname = url.pathname.replace('/upload/', '/upload/fl_attachment/')
    return url.toString()
  }

  return rawUrl
}

/** Starts the download for a message. Personal OneDrive links open the
    OneDrive page in a new tab (its Download button works for everyone);
    SharePoint and Cloudinary links download directly, and the API handles the
    rest, so our own audio files are saved instead of played. */
export function downloadMessage(message: Pick<ApiMessage, 'id' | 'downloadUrl' | 'title'>): void {
  if (!message.downloadUrl) return
  if (isPersonalOneDrive(message.downloadUrl)) {
    window.open(message.downloadUrl, '_blank', 'noopener')
    return
  }
  const direct = toDirectDownloadUrl(message.downloadUrl)
  const href =
    direct === message.downloadUrl
      ? `${API_URL}/messages/${encodeURIComponent(message.id)}/download`
      : direct
  const a = document.createElement('a')
  a.href = href
  a.download = message.title || 'sotm-message'
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** The address to play a message from on the site, or nothing when the link is
    a share page (OneDrive and similar) rather than an audio file. */
export function audioUrl(rawUrl: string): string | undefined {
  try {
    const url = new URL(rawUrl)
    return url.protocol === 'https:' && /\.(mp3|m4a|aac|ogg|wav)$/i.test(url.pathname) ? url.href : undefined
  } catch {
    return undefined
  }
}

/** Makes a flier/thumbnail URL renderable inside <img>. Personal OneDrive
    links cannot serve raw image bytes anymore, so they are dropped (the
    placeholder shows instead of a broken image). SharePoint links are
    converted; other hosts pass through untouched. */
export function toDisplayImageUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined
  if (isPersonalOneDrive(rawUrl)) return undefined
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    if (host.endsWith('.sharepoint.com')) {
      return toDirectDownloadUrl(rawUrl)
    }
  } catch {
    /* not a URL, return as-is */
  }
  return rawUrl
}

/* ---------- Formatters ---------- */

export function formatDate(iso: string): string {
  // The library files messages with no known date under 1 January 2000.
  if (isPendingYear(iso)) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDuration(minutes?: number): string {
  if (!minutes || minutes <= 0) return ''
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`
}

/** Messages whose year is not known yet are filed under this year. */
export const PENDING_YEAR = '2000'
const isPendingYear = (iso: string) => iso.startsWith(PENDING_YEAR)

/** Year options for the filter: first ministry upload year through now. */
export function yearOptions(from = 2007): string[] {
  const current = new Date().getFullYear()
  const years: string[] = []
  for (let y = current; y >= from; y--) years.push(String(y))
  return years
}
