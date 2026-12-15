import { parseWhen } from './pacific-time.ts'
import { promoState, type PromoState } from './promos.ts'

/**
 * Holiday looks (owner, 10 Dec 2026): a little seasonal flair on every page —
 * snow falling, holly beside page titles — switched on and off by date, like
 * notices and promotions. Nothing here touches the logo, the header motifs,
 * the waterline or the background art: a look is drawn on top and leaves
 * everything else as it is.
 *
 * Staff schedule looks in Site Settings → Holiday looks. The first one live,
 * in list order, is the one shown; none live means no decoration at all.
 *
 * A look is one of a closed list of themes (THEMES, below), each with art in
 * public/seasonal/<theme>/. Adding a theme is an engineering change on
 * purpose: its art is drawn and reviewed once, not uploaded.
 */
export interface ThemeArt {
  /** What the CMS list calls it. */
  label: string
  /** Shapes that fall over the page, mixed; empty means nothing falls. */
  falling: readonly string[]
  /** A small accent beside each page's main heading. */
  titleAccent: string
  /** A string of bunting or garland across the top of the page, repeated. */
  garland?: string
  /** A small scene sitting on the top edge of the footer. */
  footer?: string
  /** How many fall on a desktop (phones draw half). Default 22. */
  count?: number
  /** Smallest and largest, in pixels. Default 10–22. */
  sizes?: readonly [number, number]
  /** Drawn instead of `falling` below 12px, where a detailed shape turns to mush. */
  fallingSmall?: string
  /**
   * Share of what falls (0–1) that drifts instead: slower, swaying side to
   * side on the way down, like light snow (owner, 14 Dec 2026). Default 0.
   */
  drifters?: number
  /** Firework bursts shot up from the bottom of the screen, instead of anything falling. */
  fireworks?: readonly string[]
  /**
   * The St. Patrick's scene, instead of anything falling (owner, 14 Dec 2026,
   * after the leprechaun was turned down): a soft rainbow draws itself across
   * the page with gold sparkles along it, and four-leaf clovers sprout from
   * the bottom of the screen, sway, and sink back. About ten seconds, once.
   */
  luck?: { clover: string; sparkle: string }
}

/** What moves on the page for a look. */
export function motionOf(art: ThemeArt): 'fall' | 'fireworks' | 'luck' | 'none' {
  if (art.luck) return 'luck'
  if (art.fireworks?.length) return 'fireworks'
  return art.falling.length ? 'fall' : 'none'
}

/** In calendar order, as staff meet them in the CMS. */
export const THEMES = {
  newyear: {
    label:
      "New Year's Eve / New Year's Day — fluttering confetti, champagne by titles, stars and baubles, a clock at midnight",
    // Confetti flutters more than it falls: most of it drifts.
    falling: [
      '/seasonal/newyear/confetti-gold.svg',
      '/seasonal/newyear/confetti-silver.svg',
      '/seasonal/newyear/confetti-navy.svg',
      '/seasonal/newyear/confetti-teal.svg',
      '/seasonal/newyear/streamer.svg',
      '/seasonal/newyear/star.svg',
    ],
    count: 40,
    sizes: [10, 20],
    drifters: 0.6,
    titleAccent: '/seasonal/newyear/title.svg',
    garland: '/seasonal/newyear/garland.svg',
    footer: '/seasonal/newyear/footer.svg',
  },
  valentines: {
    label: "Valentine's Day — falling hearts, hearts by titles, heart garland, heart balloons",
    falling: ['/seasonal/valentines/heart.svg', '/seasonal/valentines/heart-pink.svg'],
    titleAccent: '/seasonal/valentines/title.svg',
    garland: '/seasonal/valentines/garland.svg',
    footer: '/seasonal/valentines/footer.svg',
  },
  stpatricks: {
    label: "St. Patrick's Day — a rainbow draws across the page, four-leaf clovers sprout and sway, green bunting",
    falling: [],
    luck: { clover: '/seasonal/stpatricks/clover.svg', sparkle: '/seasonal/stpatricks/sparkle.svg' },
    titleAccent: '/seasonal/stpatricks/title.svg',
    garland: '/seasonal/stpatricks/garland.svg',
    footer: '/seasonal/stpatricks/footer.svg',
  },
  july4: {
    label: '4th of July — fireworks shooting up, red, white and blue bunting',
    falling: [],
    fireworks: ['/seasonal/july4/burst-red.svg', '/seasonal/july4/burst-blue.svg', '/seasonal/july4/burst-gold.svg'],
    titleAccent: '/seasonal/july4/title.svg',
    garland: '/seasonal/july4/garland.svg',
    footer: '/seasonal/july4/footer.svg',
  },
  laborday: {
    label: 'Labor Day — a few gold stars, flag by titles, bunting, flag and stars',
    falling: ['/seasonal/laborday/star.svg'],
    titleAccent: '/seasonal/laborday/title.svg',
    garland: '/seasonal/laborday/garland.svg',
    footer: '/seasonal/laborday/footer.svg',
  },
  halloween: {
    label: 'Halloween / Fall — falling leaves and candy corn, friendly pumpkins, pumpkin garland',
    falling: ['/seasonal/halloween/leaf-orange.svg', '/seasonal/halloween/candy-corn.svg'],
    titleAccent: '/seasonal/halloween/title.svg',
    garland: '/seasonal/halloween/garland.svg',
    footer: '/seasonal/halloween/footer.svg',
  },
  veterans: {
    // Respectful on purpose: nothing falls.
    label: 'Veterans Day — flag by titles, bunting, flag and a gold star (nothing falling)',
    falling: [],
    titleAccent: '/seasonal/veterans/title.svg',
    garland: '/seasonal/veterans/garland.svg',
    footer: '/seasonal/veterans/footer.svg',
  },
  thanksgiving: {
    label: 'Thanksgiving — falling leaves, leaves and acorn by titles, leaf garland, harvest scene',
    falling: ['/seasonal/thanksgiving/leaf-red.svg', '/seasonal/thanksgiving/leaf-gold.svg'],
    titleAccent: '/seasonal/thanksgiving/title.svg',
    garland: '/seasonal/thanksgiving/garland.svg',
    footer: '/seasonal/thanksgiving/footer.svg',
  },
  winter: {
    label: 'Winter holidays — snowfall, holly beside page titles, a garland and a snowman',
    // Four blues from the site's navy-to-teal family, so each flake reads on the
    // cream ground (owner, 11 Dec 2026: white and pale blue were too faint).
    falling: [
      '/seasonal/winter/snowflake-navy.svg',
      '/seasonal/winter/snowflake-ocean.svg',
      '/seasonal/winter/snowflake-sky.svg',
      '/seasonal/winter/snowflake-ice.svg',
    ],
    fallingSmall: '/seasonal/winter/snow-dot.svg',
    count: 48,
    sizes: [6, 32],
    drifters: 0.4,
    titleAccent: '/seasonal/winter/holly.svg',
    garland: '/seasonal/winter/garland.svg',
    footer: '/seasonal/winter/footer.svg',
  },
} as const satisfies Record<string, ThemeArt>

/*
 * Indigenous Peoples' Day is deliberately not here (owner, 10 Dec 2026):
 * nothing on this site imitates Coast Salish art, so its look waits for
 * Lummi-approved art rather than being drawn.
 */

export type ThemeId = keyof typeof THEMES

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && Object.hasOwn(THEMES, value)
}

export interface SeasonalLook {
  theme: ThemeId
  active: boolean
  startsAt?: string
  endsAt?: string
}

/** One saved row, or null when it names no theme this build has. */
export function toLook(raw: unknown): SeasonalLook | null {
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Record<string, unknown>
  if (!isThemeId(record.theme)) {
    if (record.theme) console.error(`[seasonal] "${String(record.theme)}" is not a holiday look this site has; skipped`)
    return null
  }
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)
  return {
    theme: record.theme,
    // Unset means on, as a new row is added switched on.
    active: record.active !== false,
    startsAt: text(record.startsAt),
    endsAt: text(record.endsAt),
  }
}

export function looksFrom(settings: Record<string, unknown>): SeasonalLook[] {
  const list = Array.isArray(settings.seasonal) ? settings.seasonal : []
  return list.map(toLook).filter((look): look is SeasonalLook => look !== null)
}

export function lookState(look: SeasonalLook, now: string): PromoState {
  // A date the site cannot read keeps the look off rather than guessing: a
  // typo in the end date must never mean "snow until somebody notices".
  for (const when of [look.startsAt, look.endsAt]) {
    if (when && !parseWhen(when)) return 'off'
  }
  return promoState(look, now)
}

/** The look to draw right now (`now` is a Pacific "YYYY-MM-DD HH:MM"), or null for none. */
export function liveLook(looks: SeasonalLook[], now: string): SeasonalLook | null {
  return looks.find((look) => lookState(look, now) === 'live') ?? null
}

export interface FallingShape {
  image: string
  /** Across the page, 0–100 (%). */
  left: number
  size: number
  /** Seconds for one fall from the top of the screen to the bottom. */
  duration: number
  /**
   * Always negative: each one starts part of the way down, so the whole
   * screen is already snowing the moment the layer arrives (owner, 11 Dec
   * 2026 — a flurry that had to fall in from above took seconds to show).
   */
  delay: number
  /** Sideways drift over one fall, in pixels. */
  drift: number
  opacity: number
  /** Side-to-side sway in pixels, 0 for a straight fall. */
  sway: number
  /** Seconds for one sway left and back. */
  swayPeriod: number
}

/** The same "random" layout on every visit, so the server and the page agree. */
function seeded(seed: number) {
  let value = seed
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648
    return value / 2147483648
  }
}

/** Where everything that falls in a look starts, how big it is and how fast it goes. */
export function fallingLayout(art: ThemeArt): FallingShape[] {
  if (art.falling.length === 0) return []
  const random = seeded(260)
  const [min, max] = art.sizes ?? [10, 22]
  const round = (n: number) => Math.round(n * 10) / 10
  const count = art.count ?? 22
  const drifting = Math.round(count * (art.drifters ?? 0))
  return Array.from({ length: count }, (_, index) => {
    // Squared, so most are small and a few are big — the way snow looks.
    const size = Math.round(min + (max - min) * random() ** 2)
    // Bigger ones are nearer, so they fall a little faster and show more.
    const nearness = (size - min) / Math.max(1, max - min)
    // Spread the drifters through the list, so phones (every other one) keep their share.
    const drifts = drifting > 0 && Math.floor(((index + 1) * drifting) / count) > Math.floor((index * drifting) / count)
    const duration = round(drifts ? 20 + random() * 8 : 13 - 4 * nearness + random() * 3)
    const sway = drifts ? Math.round(18 + random() * 30) : 0
    return {
      image: size < 12 && art.fallingSmall ? art.fallingSmall : (art.falling[index % art.falling.length] as string),
      left: round(random() * 100),
      size,
      duration,
      delay: -round(random() * duration * 0.95),
      drift: Math.round((random() - 0.5) * (drifts ? 50 : 120)),
      opacity: round(0.65 + 0.3 * nearness),
      sway,
      swayPeriod: drifts ? round(3.5 + random() * 2.5) : 0,
    }
  })
}

export interface Firework {
  image: string
  /** Where it bursts: across the page (%) and down from the top (vh). */
  left: number
  top: number
  size: number
  /** Seconds from launch to the next launch. */
  period: number
  delay: number
}

/** Rockets for a fireworks look: staggered so one goes up about every 0.7 seconds. */
export function fireworksLayout(art: ThemeArt): Firework[] {
  const images = art.fireworks ?? []
  if (images.length === 0) return []
  const random = seeded(704)
  const round = (n: number) => Math.round(n * 10) / 10
  return Array.from({ length: 8 }, (_, index) => ({
    image: images[index % images.length] as string,
    left: round(8 + random() * 84),
    top: round(12 + random() * 30),
    size: Math.round(90 + random() * 80),
    period: round(5 + random() * 1.5),
    delay: round(0.2 + index * 0.7 + random() * 0.3),
  }))
}

export interface Sprout {
  /** Across the bottom of the page, 0–100 (%). */
  left: number
  size: number
  delay: number
  /** Seconds for one sway left and back. */
  swayPeriod: number
}

/** Four-leaf clovers along the bottom edge for the St. Patrick's scene, staggered left to right. */
export function luckLayout(art: ThemeArt): Sprout[] {
  if (!art.luck) return []
  const random = seeded(317)
  const round = (n: number) => Math.round(n * 10) / 10
  const count = 8
  return Array.from({ length: count }, (_, index) => ({
    left: round(4 + ((index + 0.2 + random() * 0.6) * 92) / count),
    size: Math.round(44 + random() * 30),
    delay: round(0.6 + index * 0.3 + random() * 0.2),
    swayPeriod: round(1.4 + random() * 0.8),
  }))
}
