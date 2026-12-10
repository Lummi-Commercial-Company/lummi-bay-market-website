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
}

/** In calendar order, as staff meet them in the CMS. */
export const THEMES = {
  valentines: {
    label: "Valentine's Day — falling hearts, hearts by titles, heart garland, heart balloons",
    falling: ['/seasonal/valentines/heart.svg', '/seasonal/valentines/heart-pink.svg'],
    titleAccent: '/seasonal/valentines/title.svg',
    garland: '/seasonal/valentines/garland.svg',
    footer: '/seasonal/valentines/footer.svg',
  },
  stpatricks: {
    label: "St. Patrick's Day — falling shamrocks and gold coins, green bunting, pot of gold",
    falling: ['/seasonal/stpatricks/shamrock.svg', '/seasonal/stpatricks/coin.svg'],
    titleAccent: '/seasonal/stpatricks/title.svg',
    garland: '/seasonal/stpatricks/garland.svg',
    footer: '/seasonal/stpatricks/footer.svg',
  },
  july4: {
    label: '4th of July — falling stars, red, white and blue bunting, fireworks',
    falling: ['/seasonal/july4/star-red.svg', '/seasonal/july4/star-blue.svg'],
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
    label: 'Winter holidays — light snowfall, holly beside page titles',
    falling: ['/seasonal/winter/snowflake.svg'],
    titleAccent: '/seasonal/winter/holly.svg',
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
