import { connection } from 'next/server'
import { Suspense } from 'react'
import styles from './SeasonalLook.module.css'
import { pacificStamp } from '@/lib/pacific-time'
import { fallingLayout, liveLook, looksFrom, motionOf, THEMES, type ThemeArt, type ThemeId } from '@/lib/seasonal'
import { Fireworks, LeprechaunScene } from './SeasonalScenes'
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
  const motion = motionOf(art)

  return (
    <>
      <style>{lookStyles(art)}</style>
      {motion === 'fall' && <Falling theme={theme} art={art} />}
      {motion === 'fireworks' && <Fireworks theme={theme} art={art} />}
      {motion === 'leprechaun' && art.leprechaun && <LeprechaunScene theme={theme} {...art.leprechaun} />}
    </>
  )
}

/**
 * Snow, leaves, hearts. Faint for the first few seconds, so it does not
 * compete with the page while somebody starts reading (owner, 14 Dec 2026).
 * A drifter sways inside its fall: the outer span falls, the inner one sways.
 */
function Falling({ theme, art }: { theme: ThemeId; art: ThemeArt }) {
  return (
    <div className={`${styles.layer} ${styles.gentle}`} aria-hidden="true" data-look={theme}>
      {fallingLayout(art).map((shape, index) => (
        <span
          key={index}
          className={styles.flake}
          style={
            {
              left: `${shape.left}%`,
              width: shape.size,
              height: shape.size,
              animationDuration: `${shape.duration}s`,
              animationDelay: `${shape.delay}s`,
              '--drift': `${shape.drift}px`,
              '--o': shape.opacity,
            } as React.CSSProperties
          }
        >
          <span
            className={shape.sway ? `${styles.shape} ${styles.sway}` : styles.shape}
            style={
              {
                backgroundImage: `url(${shape.image})`,
                ...(shape.sway
                  ? {
                      '--sway': `${shape.sway}px`,
                      animationDuration: `${shape.swayPeriod}s`,
                      animationDelay: `${shape.delay}s`,
                    }
                  : {}),
              } as React.CSSProperties
            }
          />
        </span>
      ))}
    </div>
  )
}
