/**
 * Pages with a route of their own whose words are a document in the CMS
 * **Pages** list (owner, 8–9 Dec 2026): /rewards, /locations, /truck-stop and
 * /fuel-prices. The document holds the title, the text and the search
 * description; the route adds what a document cannot hold — the location
 * cards, the price table, the app buttons.
 *
 * Pure, so it can be tested. The cached read is getRouteOwnedPage() in
 * lib/pages.ts.
 */

/** The routes whose words live in content/pages/<slug>.mdx. */
export const ROUTE_OWNED_SLUGS = new Set(['rewards', 'locations', 'truck-stop', 'fuel-prices'])

const NOT_A_PARAGRAPH = /^\s*(#|[-*+]\s|\d+[.)]\s|>|-{3,}|\*{3,}|_{3,})/

/**
 * The text's opening paragraph(s) — everything before the first heading, list
 * or quote — become the intro under the title; the rest renders further down.
 * So in the CMS: "the words before your first heading are the intro".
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

export interface RoutePageFallback {
  /** The <h1> when the document is missing or has no title. */
  title: string
  /** The browser-tab title when the document has no short name. */
  tabTitle: string
  description: string
}

/** What the browser tab and search results show for a route-owned page. */
export function routePageMeta(
  page: { title: string; navLabel?: string; seoDescription?: string } | undefined,
  fallback: RoutePageFallback
): { title: string; description: string } {
  return {
    title: page?.navLabel?.trim() || fallback.tabTitle,
    description: page?.seoDescription?.trim() || fallback.description,
  }
}
