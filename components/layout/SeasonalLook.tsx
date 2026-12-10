import { connection } from 'next/server'
import { Suspense } from 'react'
import styles from './SeasonalLook.module.css'
import { pacificStamp } from '@/lib/pacific-time'
import { liveLook, looksFrom, THEMES, type ThemeArt, type ThemeId } from '@/lib/seasonal'
import { getSettings } from '@/lib/settings'
import { liveDocument } from '@/lib/tina-live'

/**
 * The holiday look, if one is on (lib/seasonal.ts; Site Settings → Holiday
 * looks). Decided on every visit, in Pacific time, the way notices are
 * (components/layout/SiteAlert.tsx), so a look starts and ends on its own.
 * Nothing renders when none is live — no empty layer, no reserved space.
 *
 * Pure decoration: hidden from screen readers, never clickable, and the
 * falling part is not drawn at all for visitors who ask their device for less
 * motion.
 */
export function SeasonalLookSlot() {
  return (
    <Suspense fallback={null}>
      <LiveSeasonalLook />
    </Suspense>
  )
}

async function LiveSeasonalLook() {
  await connection()
  const live = await liveDocument('settings', 'site.json')
  const looks = live ? looksFrom(live) : (await getSettings()).seasonal
  const look = liveLook(looks, pacificStamp(new Date()))
  return look ? <SeasonalLook theme={look.theme} /> : null
}

/** How many flakes; phones draw the first ten only (SeasonalLook.module.css). */
const FLAKES = 22

/** The same "random" layout on every visit, so the server and the page agree. */
function seeded(seed: number) {
  let value = seed
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
}

/**
 * The page-wide rules for a look: the title accent on every page's main
 * heading, and — where the look has them — a garland across the top of the
 * page and a small scene on the footer's top edge. A <style> rather than a
 * class on each page, so no page can forget it and none needs touching. Every
 * address is this build's own file, never typed by staff.
 */
export function lookStyles(art: ThemeArt): string {
  const rules = [
    `main h1::after{content:"";display:inline-block;width:1.15em;height:0.7em;margin-left:0.3em;vertical-align:0.15em;background:url(${art.titleAccent}) no-repeat center/contain;}`,
  ]
  if (art.garland) {
    rules.push(
      'main{position:relative;padding-top:14px;}',
      `main::before{content:"";position:absolute;left:0;right:0;top:0;height:26px;background:url(${art.garland}) repeat-x 0 0/auto 26px;pointer-events:none;z-index:1;}`,
      '@media (max-width:599px){main::before{height:20px;background-size:auto 20px;}}'
    )
  }
  if (art.footer) {
    rules.push(
      'body>footer{position:relative;}',
      // Room above the footer, so the scene never sits on the page's last card.
      'main{padding-bottom:84px;}@media (max-width:599px){main{padding-bottom:58px;}}',
      `body>footer::before{content:"";position:absolute;left:max(16px,4%);bottom:100%;width:130px;height:90px;background:url(${art.footer}) no-repeat left bottom/contain;pointer-events:none;}`,
      '@media (max-width:599px){body>footer::before{width:90px;height:62px;}}'
    )
  }
  return rules.join('')
}

export function SeasonalLook({ theme }: { theme: ThemeId }) {
  const art: ThemeArt = THEMES[theme]
  const random = seeded(260)
  const flakes = Array.from({ length: FLAKES }, (_, index) => ({
    index,
    left: Math.round(random() * 1000) / 10,
    size: 10 + Math.round(random() * 12),
    duration: 9 + Math.round(random() * 70) / 10,
    delay: Math.round(random() * 80) / 10,
    drift: Math.round((random() - 0.5) * 120),
  }))

  const shapes = art.falling

  return (
    <>
      <style>{lookStyles(art)}</style>
      <div className={styles.layer} aria-hidden="true" data-look={theme}>
        {shapes.length === 0
          ? null
          : flakes.map((flake) => (
              <span
                key={flake.index}
                className={styles.flake}
                style={
                  {
                    left: `${flake.left}%`,
                    width: flake.size,
                    height: flake.size,
                    backgroundImage: `url(${shapes[flake.index % shapes.length]})`,
                    animationDuration: `${flake.duration}s`,
                    animationDelay: `${flake.delay}s`,
                    '--drift': `${flake.drift}px`,
                  } as React.CSSProperties
                }
              />
            ))}
      </div>
    </>
  )
}
