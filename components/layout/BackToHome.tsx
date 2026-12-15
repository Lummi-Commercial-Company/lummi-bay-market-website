'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './BackToHome.module.css'

/**
 * "← Back to Home" (owner, 15 Dec 2026).
 *
 * Lives in the layout, so every page gets it, including pages staff add in the
 * CMS, and no page can forget it. Hidden on the home page, where it would point
 * at itself.
 *
 * It always goes to Home, never "the previous page": a guest who arrived from a
 * shared post or a QR code has no previous page on this site, and the browser's
 * own Back would take them off it.
 *
 * Not a nav item: the nav stays three (ADR 0008). The hit area is 44px tall,
 * as every link a thumb aims at (ADR 0010); the visible text stays small.
 */
export function BackToHome() {
  const pathname = usePathname()
  if (!pathname || pathname === '/') return null
  return (
    <div className={styles.bar}>
      <Link href="/" className={styles.link}>
        <span aria-hidden="true" className={styles.arrow}>
          ←
        </span>
        Back to Home
      </Link>
    </div>
  )
}
