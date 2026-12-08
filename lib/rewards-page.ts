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
