import styles from './SeasonalScenes.module.css'
import { fireworksLayout, type ThemeArt, type ThemeId } from '@/lib/seasonal'

/**
 * Holiday looks that move rather than fall (owner, 14 Dec 2026): fireworks
 * shot up from the bottom of the screen for the 4th of July, and a short
 * leprechaun scene for St. Patrick's Day. Decoration only, like the falling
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

/**
 * A rainbow appears in the distance over a pot of gold, slightly soft, the
 * way a far thing is out of focus. A leprechaun runs from close up (big and
 * blurred) back to the gold, sharpening as he goes. When he reaches it the
 * rainbow fades, and he and the gold run off into the distance. Once per
 * page, about ten seconds.
 */
export function LeprechaunScene({ theme, rainbow, pot }: { theme: ThemeId; rainbow: string; pot: string }) {
  return (
    <div className={`${styles.layer} ${styles.scene}`} aria-hidden="true" data-look={theme}>
      <span className={styles.rainbow} style={{ backgroundImage: `url(${rainbow})` }} />
      <span className={styles.pot} style={{ backgroundImage: `url(${pot})` }} />
      <span className={styles.runner}>
        <Leprechaun />
      </span>
    </div>
  )
}

/** Drawn for this site: a friendly cartoon in profile, running to the right. */
function Leprechaun() {
  return (
    <svg viewBox="0 0 100 140" className={styles.leprechaun}>
      <g className={styles.bob}>
        {/* far leg and arm, a shade darker */}
        <g className={`${styles.limb} ${styles.legBack}`}>
          <path d="M46 92 L44 118" stroke="#1E6B36" strokeWidth="10" strokeLinecap="round" />
          <path d="M37 119 Q44 113 53 118 L54 124 L36 124 Z" fill="#4A2E14" />
        </g>
        <g className={`${styles.limb} ${styles.armBack}`}>
          <path d="M48 64 L40 84" stroke="#1E6B36" strokeWidth="8" strokeLinecap="round" />
          <circle cx="39" cy="86" r="4.5" fill="#F2C9A0" />
        </g>
        {/* coat, belt and buckle */}
        <path d="M34 62 Q50 52 66 62 L68 96 Q50 102 32 96 Z" fill="#2E9E4F" stroke="#1E6B36" strokeWidth="1.5" />
        <rect x="32.5" y="82" width="35" height="6" fill="#2A2820" />
        <rect x="45" y="80.5" width="10" height="9" rx="1" fill="none" stroke="#F2B705" strokeWidth="2" />
        <path d="M44 62 L50 74 L56 62" fill="none" stroke="#1E6B36" strokeWidth="1.5" />
        {/* head: face, ear, beard, eye, nose, smile */}
        <circle cx="54" cy="42" r="13" fill="#F2C9A0" />
        <ellipse cx="45" cy="43" rx="3" ry="4" fill="#E8B48A" />
        <path
          d="M42 44 Q44 62 56 64 Q68 62 68 46 Q62 52 56 51 Q48 52 42 44 Z"
          fill="#E8731A"
          stroke="#B4500C"
          strokeWidth="1"
        />
        <circle cx="59" cy="39" r="1.7" fill="#2A2820" />
        <ellipse cx="66" cy="44" rx="3" ry="2.4" fill="#E8A080" />
        <path d="M58 49 Q62 52 66 49" fill="none" stroke="#7A3A10" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="62" cy="45" r="2.2" fill="#F29C9C" opacity="0.6" />
        {/* top hat with band and buckle, tipped back */}
        <g transform="rotate(-8 54 30)">
          <rect x="38" y="27" width="34" height="5" rx="2.5" fill="#1E6B36" />
          <path d="M43 28 L45 8 L65 8 L67 28 Z" fill="#2E9E4F" stroke="#1E6B36" strokeWidth="1.5" />
          <rect x="44" y="21" width="22" height="5" fill="#2A2820" />
          <rect x="51" y="20" width="8" height="7" rx="1" fill="none" stroke="#F2B705" strokeWidth="1.8" />
        </g>
        {/* near leg and arm */}
        <g className={`${styles.limb} ${styles.legFront}`}>
          <path d="M54 92 L56 118" stroke="#2E9E4F" strokeWidth="10" strokeLinecap="round" />
          <path d="M48 119 Q56 113 66 118 L67 124 L47 124 Z" fill="#5A3A1A" />
          <rect x="53" y="117" width="5" height="4" fill="#F2B705" />
        </g>
        <g className={`${styles.limb} ${styles.armFront}`}>
          <path d="M54 64 L64 82" stroke="#2E9E4F" strokeWidth="8" strokeLinecap="round" />
          <circle cx="65" cy="84" r="4.5" fill="#F2C9A0" />
        </g>
      </g>
    </svg>
  )
}
