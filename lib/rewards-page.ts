/**
 * /rewards is a document in the CMS **Pages** list — content/pages/rewards.mdx —
 * rendered by its own route rather than by app/[slug], because the route adds
 * what a document cannot hold: the app-store buttons (Settings → Rewards app
 * links) and the LBM Rewards card (owner, 8 Dec 2026).
 *
 * Pure, so it can be tested.
 */
export const REWARDS_SLUG = 'rewards'

/** Used only if content/pages/rewards.mdx is missing or has no title. */
export const DEFAULT_REWARDS_TITLE = 'Lummi Bay Market Rewards'

const NOT_A_PARAGRAPH = /^\s*(#|[-*+]\s|\d+[.)]\s|>|-{3,}|\*{3,}|_{3,})/

/**
 * The page text's opening paragraph(s) — everything before the first heading,
 * list or quote — become the intro beside the card and above the buttons; the
 * rest renders below. So in the CMS: "the words before your first heading sit
 * next to the card".
 */
export function splitLead(body: string): { lead: string; rest: string } {
  const chunks = body.replace(/\r\n/g, '\n').trim().split(/\n\s*\n/)
  let i = 0
  for (const chunk of chunks) {
    if (chunk.trim() === '' || NOT_A_PARAGRAPH.test(chunk)) break
    i++
  }
  return { lead: chunks.slice(0, i).join('\n\n'), rest: chunks.slice(i).join('\n\n') }
}

/** The card art shipped with the site, used when Settings names none. */
export const DEFAULT_REWARDS_CARD = { src: '/brand/lbm-rewards-card.png', alt: 'The LBM Rewards card' }

/**
 * The card picture from Settings → Rewards (owner, 9 Dec 2026). Only a path on
 * this site is used — the image optimiser serves nothing else (next.config.js,
 * no remotePatterns) — so a blank or outside address falls back to the shipped
 * card, and an outside one is reported rather than drawn.
 */
export function rewardsCardFrom(rewards: { cardImage?: string; cardAlt?: string }): { src: string; alt: string } {
  const src = (rewards.cardImage ?? '').trim()
  const alt = (rewards.cardAlt ?? '').trim() || DEFAULT_REWARDS_CARD.alt
  if (!src) return { src: DEFAULT_REWARDS_CARD.src, alt }
  if (!src.startsWith('/') || src.startsWith('//')) {
    console.error(`[rewards] card picture "${src}" is not a file on this site; showing the default card`)
    return { src: DEFAULT_REWARDS_CARD.src, alt }
  }
  return { src, alt }
}
