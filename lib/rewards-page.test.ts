import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { splitFrontmatter } from './frontmatter.ts'
import { DEFAULT_REWARDS_CARD, REWARDS_SLUG, rewardsCardFrom, splitLead } from './rewards-page.ts'

/** /rewards is a document in the CMS Pages list (owner, 8 Dec 2026). */
test('the Rewards document lives in content/pages with a title and the programme text', () => {
  const { data, body } = splitFrontmatter(readFileSync(`content/pages/${REWARDS_SLUG}.mdx`, 'utf8'))
  assert.equal(data.title, 'Lummi Bay Market Rewards')
  for (const heading of ['## How to enroll', '## Earning points', '## Spending points', '## Questions']) {
    assert.ok(body.includes(heading), `body is missing "${heading}"`)
  }
  const { lead, rest } = splitLead(body)
  assert.match(lead, /^Earn on fuel/)
  assert.ok(rest.startsWith('## How to enroll'))
})

test('the words before the first heading are the intro; the rest renders below', () => {
  assert.deepEqual(splitLead('One.\n\nTwo.\n\n## H\n\nThree.'), { lead: 'One.\n\nTwo.', rest: '## H\n\nThree.' })
})

test('text that opens with a heading, list or quote has no intro and loses nothing', () => {
  for (const body of ['## H\n\nText.', '- a\n- b', '> fine print']) {
    assert.deepEqual(splitLead(body), { lead: '', rest: body })
  }
})

test('an empty body gives an empty intro and an empty rest', () => {
  assert.deepEqual(splitLead(''), { lead: '', rest: '' })
})

/** The card picture is set in Settings → Rewards (owner, 9 Dec 2026). */
test('the card picture comes from Settings when it is a file on this site', () => {
  assert.deepEqual(rewardsCardFrom({ cardImage: '/uploads/new-card.png', cardAlt: 'New card' }), {
    src: '/uploads/new-card.png',
    alt: 'New card',
  })
})

test('a blank picture or description falls back to the shipped card', () => {
  assert.deepEqual(rewardsCardFrom({}), DEFAULT_REWARDS_CARD)
  assert.deepEqual(rewardsCardFrom({ cardImage: '  ', cardAlt: '' }), DEFAULT_REWARDS_CARD)
})

test('an outside address is never drawn: the shipped card shows instead', () => {
  const quiet = console.error
  console.error = () => {}
  try {
    for (const cardImage of ['https://example.com/x.png', '//example.com/x.png', 'javascript:alert(1)']) {
      assert.equal(rewardsCardFrom({ cardImage }).src, DEFAULT_REWARDS_CARD.src, cardImage)
    }
  } finally {
    console.error = quiet
  }
})

test('the card Settings name, and the standard card, are both files in public/', () => {
  // Staff choose the card in the CMS, so the path is theirs to change; what
  // must hold is that it points at a file this build ships. On 11 Dec 2026 a
  // Settings save rewrote the standard card's path under /uploads (the CMS
  // media root) and the live card went to a 404 with every check green.
  const settings = JSON.parse(readFileSync('content/settings/site.json', 'utf8'))
  const card = rewardsCardFrom(settings.rewards)
  assert.ok(existsSync(`public${card.src}`), `public${card.src} is missing`)
  assert.ok(existsSync(`public${DEFAULT_REWARDS_CARD.src}`), `public${DEFAULT_REWARDS_CARD.src} is missing`)
})
