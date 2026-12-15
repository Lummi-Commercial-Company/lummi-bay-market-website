import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { splitFrontmatter } from './frontmatter.ts'
import { ROUTE_OWNED_SLUGS, routePageMeta, splitLead } from './route-page.ts'

const FALLBACK = { title: 'Fallback H1', tabTitle: 'Tab', description: 'Fallback description.' }

/** Their words are CMS Pages documents (owner, 9 Dec 2026). */
test('every route-owned page has its document, with a title and a short name', () => {
  for (const slug of ROUTE_OWNED_SLUGS) {
    const { data } = splitFrontmatter(readFileSync(`content/pages/${slug}.mdx`, 'utf8'))
    assert.ok(typeof data.title === 'string' && data.title.trim(), `${slug}.mdx has no title`)
    assert.ok(typeof data.navLabel === 'string' && data.navLabel.trim(), `${slug}.mdx has no short name`)
  }
})

/** Before these documents existed, "Every page except home" promos showed on these pages. */
test('route-owned pages keep the promotions band on, as they had it before', () => {
  for (const slug of ROUTE_OWNED_SLUGS) {
    const { data } = splitFrontmatter(readFileSync(`content/pages/${slug}.mdx`, 'utf8'))
    assert.equal(data.showPromos, true, `${slug}.mdx turns the promotions band off`)
  }
})

test('the shipped intros are what the pages said when the words were in code', () => {
  const lead = (slug: string) => splitLead(splitFrontmatter(readFileSync(`content/pages/${slug}.mdx`, 'utf8')).body)
  assert.equal(lead('locations').lead, 'Three places to stop, all on Lummi Nation.')
  assert.match(lead('truck-stop').lead, /^A fuel station for truckers/)
  // The fuel page opens with its fine print as a quote, so it has no intro and
  // the fine print renders under the table.
  assert.deepEqual(lead('fuel-prices'), {
    lead: '',
    rest: '> Prices subject to change. Only regular, diesel and DEF are posted here.',
  })
})

test('tab title is the short name, description is the search description', () => {
  assert.deepEqual(routePageMeta({ title: 'Truck Stop at Exit 260', navLabel: 'Truck Stop', seoDescription: 'Diesel.' }, FALLBACK), {
    title: 'Truck Stop',
    description: 'Diesel.',
  })
})

test('a missing document or blank fields fall back field by field', () => {
  assert.deepEqual(routePageMeta(undefined, FALLBACK), { title: 'Tab', description: 'Fallback description.' })
  assert.deepEqual(routePageMeta({ title: 'T', navLabel: ' ', seoDescription: '' }, FALLBACK), {
    title: 'Tab',
    description: 'Fallback description.',
  })
})
