import type { Metadata } from 'next'
import { Suspense } from 'react'
import styles from '../page.module.css'
import { FuelPriceBlock, FuelPriceBlockFallback } from '@/components/fuel/FuelPriceBlock'
import { FuelPriceRail } from '@/components/fuel/FuelPriceRail'
import { LocationList } from '@/components/locations/LocationList'
import { PromoSlot } from '@/components/promos/PromoRegion'
import { PageBlocks } from '@/components/pages/PageBlocks'
import sectionStyles from '@/components/pages/PageSections.module.css'
import { Markdown } from '@/lib/markdown'
import { getRouteOwnedPage } from '@/lib/pages'
import { routePageMeta, splitLead } from '@/lib/route-page'

const SLUG = 'locations'

/** Shown only if content/pages/locations.mdx is missing or a field is blank. */
const FALLBACK = {
  title: 'Locations',
  tabTitle: 'Locations',
  description:
    'Lummi Bay Market at Exit 260, the Minimart on Haxton Way and Fisherman’s Cove on Lummi View Drive.',
}

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = routePageMeta(await getRouteOwnedPage(SLUG), FALLBACK)
  return { title, description }
}

/**
 * The index is derived from the Location files — never authored (ADR 0009).
 * It is the full list, Truck Stop callout first, like Home.
 *
 * The title, intro and any extra text are a document in the CMS Pages list,
 * content/pages/locations.mdx (owner, 9 Dec 2026). Text before its first
 * heading is the intro; the rest, and any extra sections, follow the list.
 */
export default async function LocationsPage() {
  const page = await getRouteOwnedPage(SLUG)
  const { lead, rest } = splitLead(page?.body ?? '')

  return (
    <div className={styles.pagegrid}>
      <div className={styles.maincol}>
        <h1>{page?.title ?? FALLBACK.title}</h1>
        <Markdown source={lead} className={styles.lede} />
      </div>

      <FuelPriceRail>
        <Suspense fallback={<FuelPriceBlockFallback />}>
          <FuelPriceBlock subject="exit-260" />
        </Suspense>
      </FuelPriceRail>

      <PromoSlot target={{ key: `pages/${SLUG}`, allowAllInterior: page?.showPromos ?? true }} rows={page?.promoRows} />

      <div className={styles.rest}>
        <LocationList />
        <Markdown source={rest} className={sectionStyles.prose} />
        <PageBlocks blocks={page?.blocks ?? []} />
      </div>
    </div>
  )
}
