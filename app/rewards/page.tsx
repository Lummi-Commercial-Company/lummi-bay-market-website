import type { Metadata } from 'next'
import { Suspense } from 'react'
import styles from '../page.module.css'
import { FuelPriceBlock, FuelPriceBlockFallback } from '@/components/fuel/FuelPriceBlock'
import { FuelPriceRail } from '@/components/fuel/FuelPriceRail'
import { PromoSlot } from '@/components/promos/PromoRegion'
import sectionStyles from '@/components/pages/PageSections.module.css'
import { Markdown } from '@/lib/markdown'
import { getRewardsPage } from '@/lib/pages'
import { getSettings } from '@/lib/settings'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getRewardsPage()
  return {
    title: 'Rewards',
    description: page.seoDescription,
    alternates: { canonical: '/rewards' },
  }
}

/**
 * The Rewards app-promo page. Rewards appears in exactly three places on this
 * site: the header pill, this page, and the footer. Nowhere else (ADR 0006).
 * No loyalty logic is built here — the programme lives in the app.
 *
 * The words — title, intro and the text under the buttons — are a CMS document,
 * content/rewards/rewards.mdx ("Rewards page" in the CMS), so staff change
 * them without a developer (owner, 7 Dec 2026). The buttons come from
 * Settings → Rewards app links; the price block stays here.
 *
 * It carries the price block like every other page (ADR 0005). This page was
 * the one that did not, which since 18 Sep 2026 also left it with no route to
 * /fuel-prices at all — the panel's "All prices" link is now the only one
 * (ADR 0008, amended).
 */
export default async function RewardsPage() {
  const [{ rewards }, page] = await Promise.all([getSettings(), getRewardsPage()])

  return (
    <div className={styles.pagegrid}>
      <div className={styles.maincol}>
        <h1>{page.title}</h1>
        <p className={styles.lede}>
          {page.intro}
        </p>

        <ul className={styles.badges}>
          {rewards.appStoreUrl ? (
            <li>
              <a className={styles.badge} href={rewards.appStoreUrl} target="_blank" rel="noopener noreferrer">
                Download for iPhone
                <span className="visually-hidden">(opens in a new tab)</span>
              </a>
            </li>
          ) : null}
          {rewards.playStoreUrl ? (
            <li>
              <a className={styles.badge} href={rewards.playStoreUrl} target="_blank" rel="noopener noreferrer">
                Download for Android
                <span className="visually-hidden">(opens in a new tab)</span>
              </a>
            </li>
          ) : null}
        </ul>

        <Markdown source={page.body} className={`${sectionStyles.prose} ${styles.sectionStart}`} />
      </div>

      {/* The same price block every other page carries. Subject defaults to the
          flagship, as on Home and the general pages — this page has no Location
          of its own. FuelPriceBlockProps still carries the open question of what
          that default should be; it is the client's call, not this page's. */}
      <FuelPriceRail>
        <Suspense fallback={<FuelPriceBlockFallback />}>
          <FuelPriceBlock />
        </Suspense>
      </FuelPriceRail>

      <PromoSlot target={{}} />
    </div>
  )
}
