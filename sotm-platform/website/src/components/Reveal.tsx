import type { ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Kept so existing pages do not need changing. No longer animates. */
  delay?: 0 | 1 | 2 | 3
  as?: 'div' | 'section' | 'article' | 'li' | 'header' | 'figure'
}

/** Plain wrapper. Content is visible straight away on every device. */
export default function Reveal({ children, className, as: Tag = 'div' }: RevealProps) {
  return <Tag className={className}>{children}</Tag>
}
