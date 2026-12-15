import Image from 'next/image'
import Link from 'next/link'
import styles from './RewardsCardNote.module.css'
import card from '@/app/rewards/rewards.module.css'
import { Markdown } from '@/lib/markdown'
import { rewardsCardFrom } from '@/lib/rewards-page'
import { getSettings } from '@/lib/settings'

/**
 * The "LBM Rewards card" section (owner, 15 Dec 2026): for an offer that needs
 * the card at checkout. The picture is Settings → Rewards, the same one the
 * Rewards page shows, at the same size and tilt.
 *
 * ADR 0006 keeps Rewards *advertising* to the header pill, /rewards and the
 * footer. This is a condition of an offer, not an advert for the programme —
 * the owner's call, recorded in CLAUDE.md.
 */
export async function RewardsCardNote({ heading, text }: { heading?: string; text?: string }) {
  const { rewards } = await getSettings()
  const picture = rewardsCardFrom(rewards)
  return (
    <section className={styles.note}>
      <Image
        src={picture.src}
        alt={picture.alt}
        width={686}
        height={433}
        sizes="200px"
        loading="lazy"
        className={`${card.card} ${styles.card}`}
      />
      <div className={styles.text}>
        <h2 className={styles.heading}>{heading || 'Show your LBM Rewards card'}</h2>
        {text ? <Markdown source={text} /> : null}
        <Link className={styles.more} href="/rewards">
          About LBM Rewards <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
