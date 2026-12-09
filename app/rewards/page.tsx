import type { Metadata } from 'next'
import Image from 'next/image'
import { Suspense } from 'react'
import styles from '../page.module.css'
import r from './rewards.module.css'
import { FuelPriceBlock, FuelPriceBlockFallback } from '@/components/fuel/FuelPriceBlock'
import { FuelPriceRail } from '@/components/fuel/FuelPriceRail'
import { PageBlocks } from '@/components/pages/PageBlocks'
import sectionStyles from '@/components/pages/PageSections.module.css'
import { PromoSlot } from '@/components/promos/PromoRegion'
import { excerptFromMarkdown, Markdown } from '@/lib/markdown'
import { getRouteOwnedPage } from '@/lib/pages'
import { DEFAULT_REWARDS_TITLE, REWARDS_SLUG, rewardsCardFrom, splitLead } from '@/lib/rewards-page'
import { getSettings } from '@/lib/settings'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getRouteOwnedPage(REWARDS_SLUG)
  const description = page?.seoDescription || (page ? excerptFromMarkdown(page.body) : '')
  return {
    title: 'Rewards',
    ...(description ? { description } : {}),
    alternates: { canonical: '/rewards' },
    ...(page?.noindex ? { robots: { index: false, follow: true } } : {}),
  }
}

/**
 * The Rewards page. Rewards appears in exactly three places on this site: the
 * header pill, this page, and the footer. Nowhere else (ADR 0006). No loyalty
 * logic is built here — the programme lives in the app.
 *
 * Its words are a document in the CMS **Pages** list, content/pages/rewards.mdx
 * (owner, 8 Dec 2026): the title, the text and any extra sections are staff's.
 * The opening paragraph(s) of the text, before the first heading, sit beside
 * the card and above the buttons (lib/rewards-page.ts). This route adds only
 * what a document cannot hold: the LBM Rewards card picture and the app-store
 * buttons (both Settings → Rewards) and the price block every page carries
 * (ADR 0005, ADR 0008).
 */
export default async function RewardsPage() {
  const [{ rewards }, page] = await Promise.all([getSettings(), getRouteOwnedPage(REWARDS_SLUG)])
  const { lead, rest } = splitLead(page?.body ?? '')
  const card = rewardsCardFrom(rewards)

  const promoSlot = (
    <PromoSlot target={{ key: `pages/${REWARDS_SLUG}`, allowAllInterior: page?.showPromos ?? false }} rows={page?.promoRows} />
  )

  return (
    <div className={styles.pagegrid}>
      <div className={styles.maincol}>
        <h1>{page?.title ?? DEFAULT_REWARDS_TITLE}</h1>

        <div className={r.hero}>
          <Image
            src={card.src}
            alt={card.alt}
            width={686}
            height={433}
            sizes="(min-width: 640px) 260px, 240px"
            className={r.card}
            priority
          />

          <div className={r.heroText}>
            <Markdown source={lead} className={r.lead} />

            {rewards.appStoreUrl || rewards.playStoreUrl ? (
              <>
                {/* The stores' own badges, unaltered (public/brand/badges/README.md). */}
                <ul className={r.stores} aria-label="Download the app">
                  {rewards.appStoreUrl ? (
                    <li>
                      <a className={r.store} href={rewards.appStoreUrl} target="_blank" rel="noopener noreferrer">
                        <Image
                          src="/brand/badges/app-store-badge.svg"
                          alt="Download on the App Store (opens in a new tab)"
                          width={120}
                          height={40}
                          unoptimized
                          className={r.badgeApple}
                        />
                      </a>
                    </li>
                  ) : null}
                  {rewards.playStoreUrl ? (
                    <li>
                      <a className={r.store} href={rewards.playStoreUrl} target="_blank" rel="noopener noreferrer">
                        <Image
                          src="/brand/badges/google-play-badge.png"
                          alt="Get it on Google Play (opens in a new tab)"
                          width={564}
                          height={168}
                          className={r.badgeGoogle}
                        />
                      </a>
                    </li>
                  ) : null}
                </ul>
                <p className={r.trademarks}>
                  {rewards.appStoreUrl
                    ? 'Apple and the Apple logo are trademarks of Apple Inc., registered in the U.S. and other countries. App Store is a service mark of Apple Inc. '
                    : null}
                  {rewards.playStoreUrl ? 'Google Play and the Google Play logo are trademarks of Google LLC.' : null}
                </p>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* The same price block every other page carries (ADR 0005, ADR 0006). */}
      <FuelPriceRail>
        <Suspense fallback={<FuelPriceBlockFallback />}>
          <FuelPriceBlock />
        </Suspense>
      </FuelPriceRail>

      {promoSlot}

      <div className={styles.rest}>
        <Markdown source={rest} className={sectionStyles.prose} />
        <PageBlocks blocks={page?.blocks ?? []} />
      </div>
    </div>
  )
}
