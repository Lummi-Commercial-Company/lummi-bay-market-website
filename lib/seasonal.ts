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
 * A look is one of a closed list of themes, each with art in
 * public/seasonal/<theme>/. Adding a theme is an engineering change on
 * purpose: its art is drawn and reviewed once, not uploaded.
 */
export const THEMES = {
  winter: {
    label: 'Winter holidays — light snowfall, holly beside page titles',
    /** Falling flakes over the page. */
    falling: 'snowflake',
    /** A small sprig beside each page's main heading. */
    titleAccent: '/seasonal/winter/holly.svg',
  },
} as const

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
