import type { Metadata } from 'next'
import { Suspense } from 'react'
import styles from '../page.module.css'
import { FuelPriceBlock, FuelPriceBlockFallback } from '@/components/fuel/FuelPriceBlock'
import { FuelPriceRail } from '@/components/fuel/FuelPriceRail'
import { PromoSlot } from '@/components/promos/PromoRegion'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Rewards',
  description: 'The Lummi Bay Market rewards app — points on fuel and in the store.',
  alternates: { canonical: '/rewards' },
}

/**
 * The Rewards app-promo page. Rewards appears in exactly three places on this
 * site: the header pill, this page, and the footer. Nowhere else (ADR 0006).
 * No loyalty logic is built here — the programme lives in the app.
 *
 * It carries the price block like every other page (ADR 0005). This page was
 * the one that did not, which since 18 Sep 2026 also left it with no route to
 * /fuel-prices at all — the panel's "All prices" link is now the only one
 * (ADR 0008, amended).
 */
export default async function RewardsPage() {
  const { rewards } = await getSettings()

  return (
    <div className={styles.pagegrid}>
      <div className={styles.maincol}>
        <h1>Lummi Bay Market Rewards</h1>
        <p className={styles.lede}>
          Earn on fuel and in the store, and get member offers at all three locations.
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

        {/* Programme facts from the 2025 LBM Rewards brochure. Kept informational
            on purpose: how it works, not a sales pitch (owner, 7 Dec 2026). */}
        <h2 className={styles.sectionStart}>How to enroll</h2>
        <ul>
          <li>Online at lbmrewards.com</li>
          <li>In the Lummi Bay Market Rewards app</li>
          <li>
            By phone: <a href="tel:+18447704526">844-770-4LBM (844-770-4526)</a>,
            5am&ndash;5pm Pacific, Monday&ndash;Friday
          </li>
        </ul>

        <h2>Earning points</h2>
        <p>
          At checkout, show your LBM Rewards card, scan the virtual card in the app, or
          enter your enrolled 10-digit phone number. Points are added on every eligible
          purchase:
        </p>
        <ul>
          <li>1 point per gallon of fuel</li>
          <li>1 point per $1 spent in the store</li>
        </ul>

        <h2>Spending points</h2>
        <p>
          You must be enrolled to redeem. Points are redeemed inside the store with the
          cashier at any participating location: tell the cashier at the start of your
          purchase that you would like to use your points. Points you have, up to the
          total of your purchase, are applied to the sale.
        </p>

        <h2>Questions</h2>
        <h3>When can I start earning?</h3>
        <p>As soon as you pick up a card and make a qualifying purchase.</p>
        <h3>Do points expire?</h3>
        <p>Yes, after one year of inactivity.</p>
        <h3>What if I lose my card?</h3>
        <p>
          If your card is enrolled, pick up a new card at a participating location and
          call the number on the back. Points from your old card are moved to the new one.
        </p>
        <h3>How do I check my balance?</h3>
        <p>Any time, at lbmrewards.com or in the app.</p>

        <p className={styles.note}>
          Keep your account information up to date. Some exclusions may apply. A card
          must be enrolled to redeem points. Points are not redeemable for cash. See a
          cashier for details, or call 844-770-4LBM (844-770-4526).
        </p>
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
