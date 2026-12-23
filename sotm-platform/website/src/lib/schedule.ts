/* Works out the next Morning Dew broadcast and shows it in the visitor's own
   time. Nigeria (WAT) is always one hour ahead of UTC, with no clock changes. */
import { MORNING_DEW } from '../data'

const HOUR = 3_600_000
const DAY = 24 * HOUR
const WAT_OFFSET = HOUR

export interface Broadcast {
  live: boolean
  start: Date
}

export function nextMorningDew(now: Date = new Date()): Broadcast {
  const wat = new Date(now.getTime() + WAT_OFFSET)
  const midnightUtc = Date.UTC(wat.getUTCFullYear(), wat.getUTCMonth(), wat.getUTCDate()) - WAT_OFFSET
  for (let i = 0; i < 8; i++) {
    const start = midnightUtc + i * DAY + MORNING_DEW.startHourWat * HOUR
    const weekday = new Date(start + WAT_OFFSET).getUTCDay()
    if (weekday === 0 || weekday === 6) continue
    const end = start + MORNING_DEW.minutes * 60_000
    if (now.getTime() < end) return { live: now.getTime() >= start, start: new Date(start) }
  }
  return { live: false, start: now }
}

export function inWat(date: Date): string {
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'Africa/Lagos' }).format(date)
  return `${day}, ${MORNING_DEW.timeLabel}`
}

/** The same moment on the visitor's clock, or null when they share Nigerian time. */
export function inVisitorTime(date: Date): string | null {
  if (date.getTimezoneOffset() === -60) return null
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  }).format(date)
}
