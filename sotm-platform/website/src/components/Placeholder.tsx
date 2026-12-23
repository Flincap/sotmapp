import { SITE_SHORT } from '../data'

interface PlaceholderProps {
  label: string
  className?: string
}

/** Branded artwork for messages that were uploaded without a picture. */
export default function Placeholder({ className = '' }: PlaceholderProps) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center bg-plum-deep ${className}`.trim()}>
      <img src="/images/logo-light.png" alt={SITE_SHORT} width={132} height={54} className="h-12 w-auto opacity-80" />
    </div>
  )
}
