import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { splitFrontmatter } from './frontmatter.ts'
import { REWARDS_SLUG, splitLead } from './rewards-page.ts'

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
