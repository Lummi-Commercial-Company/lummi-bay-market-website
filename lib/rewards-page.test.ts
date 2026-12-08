import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { DEFAULT_REWARDS_PAGE, REWARDS_PAGE_FILE, rewardsPageFrom } from './rewards-page.ts'

/** /rewards reads its words from the CMS document (owner, 7 Dec 2026). */
test('the shipped document gives the page its title, intro and programme text', () => {
  const page = rewardsPageFrom(readFileSync(`content/${REWARDS_PAGE_FILE}`, 'utf8'))
  assert.equal(page.title, 'Lummi Bay Market Rewards')
  assert.match(page.intro, /^Earn on fuel/)
  for (const heading of ['## How to enroll', '## Earning points', '## Spending points', '## Questions']) {
    assert.ok(page.body.includes(heading), `body is missing "${heading}"`)
  }
  assert.ok(!page.body.includes('Phase 3'), 'the developer placeholder is gone')
})

test('a missing file falls back to the defaults, so the page still renders', () => {
  assert.deepEqual(rewardsPageFrom(null), DEFAULT_REWARDS_PAGE)
})

test('a blank title or intro falls back field by field; the body is kept as written', () => {
  const page = rewardsPageFrom("---\ntitle: ''\nintro: Staff wrote this\n---\n\nBody text.\n")
  assert.equal(page.title, DEFAULT_REWARDS_PAGE.title)
  assert.equal(page.intro, 'Staff wrote this')
  assert.equal(page.body.trim(), 'Body text.')
})
