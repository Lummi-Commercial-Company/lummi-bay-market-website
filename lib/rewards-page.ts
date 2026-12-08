import { splitFrontmatter } from './frontmatter.ts'

/**
 * The words on /rewards — the `rewardsPage` collection, one document at
 * content/rewards/rewards.mdx, so staff change them in the CMS rather than a
 * developer changing the page (owner, 7 Dec 2026).
 *
 * Only the words. The app-store buttons stay in Settings → Rewards app links
 * and the price block stays in the route, so a document cannot lose either.
 * A missing or unreadable file falls back to the title and intro the page
 * shipped with, and an empty body: the page still renders its buttons.
 *
 * Pure, so it can be tested; the cached read is `getRewardsPage()` in
 * lib/pages.ts beside the other page documents.
 */
export interface RewardsPageDoc {
  title: string
  intro: string
  seoDescription: string
  body: string
}

export const REWARDS_PAGE_FILE = 'rewards/rewards.mdx'

export const DEFAULT_REWARDS_PAGE: RewardsPageDoc = {
  title: 'Lummi Bay Market Rewards',
  intro: 'Earn on fuel and in the store, and get member offers at all three locations.',
  seoDescription: 'The Lummi Bay Market rewards app — points on fuel and in the store.',
  body: '',
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Pure: the file's text → the page's words, defaults where a field is blank. */
export function rewardsPageFrom(raw: string | null): RewardsPageDoc {
  if (raw === null) return DEFAULT_REWARDS_PAGE
  const { data, body } = splitFrontmatter(raw)
  return {
    title: text(data.title) || DEFAULT_REWARDS_PAGE.title,
    intro: text(data.intro) || DEFAULT_REWARDS_PAGE.intro,
    seoDescription: text(data.seoDescription) || DEFAULT_REWARDS_PAGE.seoDescription,
    body,
  }
}
