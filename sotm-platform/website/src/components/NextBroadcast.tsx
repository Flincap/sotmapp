import { useEffect, useState } from 'react'
import { inVisitorTime, inWat, nextMorningDew } from '../lib/schedule'

/** "On air now", or the next scheduled Morning Dew in Nigerian and local time. */
export default function NextBroadcast({ className = '' }: { className?: string }) {
  const [next, setNext] = useState(() => nextMorningDew())
  useEffect(() => {
    const timer = window.setInterval(() => setNext(nextMorningDew()), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  const local = inVisitorTime(next.start)

  if (next.live) {
    return <p className={`font-bold text-gold-bright ${className}`}>Scheduled on air now. Join in.</p>
  }
  return (
    <p className={className}>
      Next: {inWat(next.start)}
      {local && <span className="block opacity-80">{local} where you are</span>}
    </p>
  )
}
