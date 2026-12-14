import styles from './SeasonalScenes.module.css'
import { fireworksLayout, luckLayout, type ThemeArt, type ThemeId } from '@/lib/seasonal'

/**
 * Holiday looks that move rather than fall (owner, 14 Dec 2026): fireworks
 * shot up from the bottom of the screen for the 4th of July, and a rainbow
 * with sprouting clovers for St. Patrick's Day. Decoration only, like the falling
 * layer: hidden from screen readers, never clickable, not drawn at all when a
 * visitor's device asks for less motion, and finished within seconds.
 */

/** Each rocket climbs, bursts, fades; three rounds each, staggered. */
export function Fireworks({ theme, art }: { theme: ThemeId; art: ThemeArt }) {
  return (
    <div className={styles.layer} aria-hidden="true" data-look={theme}>
      {fireworksLayout(art).map((firework, index) => (
        <span
          key={index}
          className={styles.firework}
          style={
            {
              left: `${firework.left}%`,
              top: `${firework.top}vh`,
              width: firework.size,
              height: firework.size,
              '--rise': `calc(100vh - ${firework.top}vh)`,
              animationDuration: `${firework.period}s`,
              animationDelay: `${firework.delay}s`,
            } as React.CSSProperties
          }
        >
          <span className={styles.rocket} />
          <span className={styles.burst} style={{ backgroundImage: `url(${firework.image})` }} />
        </span>
      ))}
    </div>
  )
}

const RAINBOW = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA']

/** Points along the rainbow's outer arc for the sparkles, as % of its box. */
const SPARKLES = [155, 128, 104, 82, 58, 32].map((degrees) => {
  const angle = (degrees * Math.PI) / 180
  return { left: 50 + 45 * Math.cos(angle), top: 100 - 92 * Math.sin(angle) }
})

/**
 * St. Patrick's (owner, 14 Dec 2026, in place of the leprechaun): a soft
 * rainbow draws itself across the page, gold sparkles twinkle along it, and
 * four-leaf clovers sprout from the bottom edge, sway, and sink back. Pale on
 * purpose so it never competes with the page; about ten seconds, once.
 */
export function LuckScene({
  theme,
  art,
  clover,
  sparkle,
}: {
  theme: ThemeId
  art: ThemeArt
  clover: string
  sparkle: string
}) {
  return (
    <div className={`${styles.layer} ${styles.luck}`} aria-hidden="true" data-look={theme}>
      <div className={styles.arc}>
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none">
          {RAINBOW.map((color, index) => (
            <path
              key={color}
              d={`M${50 + index * 16} 300 A${450 - index * 16} ${280 - index * 16} 0 0 1 ${950 - index * 16} 300`}
              pathLength={1}
              stroke={color}
              className={styles.band}
              style={{ animationDelay: `${index * 0.12}s` }}
            />
          ))}
        </svg>
        {SPARKLES.map((point, index) => (
          <span
            key={index}
            className={styles.sparkle}
            style={{
              left: `${point.left}%`,
              top: `${point.top}%`,
              backgroundImage: `url(${sparkle})`,
              animationDelay: `${1.6 + index * 0.25}s`,
            }}
          />
        ))}
      </div>
      {luckLayout(art).map((sprout, index) => (
        <span
          key={index}
          className={styles.sprout}
          style={{
            left: `${sprout.left}%`,
            width: sprout.size,
            height: sprout.size * 1.4,
            animationDelay: `${sprout.delay}s`,
          }}
        >
          <span
            className={styles.clover}
            style={{ backgroundImage: `url(${clover})`, animationDuration: `${sprout.swayPeriod}s` }}
          />
        </span>
      ))}
    </div>
  )
}
