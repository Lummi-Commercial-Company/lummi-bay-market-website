import assert from 'node:assert/strict'
import test from 'node:test'
import { folderDeleteWarning, folderOf, groupPromoList, isActive, type ListedPromo } from './promo-pages.ts'
import type { StatusTag } from './promo-status.ts'

const promo = (id: string, tag: StatusTag, headline = id): ListedPromo => ({
  id,
  headline,
  status: { tag, label: tag, detail: '' },
})

/** Active = live or upcoming (owner, 9 Dec 2026). */
test('live, waiting and scheduled are Active; ended, off and problem are Inactive', () => {
  assert.deepEqual(
    (['live', 'waiting', 'scheduled', 'ended', 'off', 'problem'] as StatusTag[]).map(isActive),
    [true, true, true, false, false, false]
  )
})

test('promotions split into Active then Inactive, keeping their order within each', () => {
  const list = groupPromoList(
    [promo('a.mdx', 'live'), promo('b.mdx', 'waiting'), promo('c.mdx', 'scheduled'), promo('d.mdx', 'off'), promo('e.mdx', 'ended')],
    ['a.mdx', 'b.mdx', 'c.mdx', 'd.mdx', 'e.mdx']
  )
  assert.deepEqual(list.active.map((p) => p.id), ['a.mdx', 'b.mdx', 'c.mdx'])
  assert.deepEqual(list.inactive.map((p) => p.id), ['d.mdx', 'e.mdx'])
  assert.deepEqual(list.folders, [])
})

test('a folder lists its promotions and files; its placeholder is deleted last', () => {
  const promos = [promo('6th/game.mdx', 'live', 'Game'), promo('top.mdx', 'live')]
  const list = groupPromoList(promos, ['top.mdx', '6th/game.mdx'])
  assert.deepEqual(list.folders, [
    { name: '6th', promos: [promos[0]], files: ['6th/game.mdx'], placeholders: ['6th/.gitkeep.mdx'] },
  ])
})

test("an empty folder (known only from Tina's folder list) is still listed, so it can be deleted", () => {
  const list = groupPromoList([], ['top.mdx'], ['empty'])
  assert.deepEqual(list.folders, [{ name: 'empty', promos: [], files: [], placeholders: ['empty/.gitkeep.mdx'] }])
})

test('a folder inside a folder: both listed; deleting the outer takes everything, deepest placeholder first', () => {
  const inner = promo('a/b/x.mdx', 'ended')
  const list = groupPromoList([inner], ['a/b/x.mdx'], ['a'])
  assert.deepEqual(list.folders.map((f) => f.name), ['a', 'a/b'])
  assert.deepEqual(list.folders[0]!.files, ['a/b/x.mdx'])
  assert.deepEqual(list.folders[0]!.placeholders, ['a/b/.gitkeep.mdx', 'a/.gitkeep.mdx'])
  assert.deepEqual(list.folders[0]!.promos, [inner])
})

test('a folder whose name starts like another does not take its files', () => {
  const list = groupPromoList([], ['promo-2026/x.mdx'], ['promo'])
  const folder = list.folders.find((f) => f.name === 'promo')!
  assert.deepEqual(folder.files, [])
  assert.deepEqual(folder.placeholders, ['promo/.gitkeep.mdx'])
})

test('the folder warning names every promotion that will go', () => {
  const warning = folderDeleteWarning({ name: '6th', promos: [promo('6th/a.mdx', 'live', 'Spin to Win'), promo('6th/b.mdx', 'off', 'Polar Bear')], files: [], placeholders: [] })
  assert.match(warning, /the 2 promotions in it/)
  assert.match(warning, /Spin to Win/)
  assert.match(warning, /Polar Bear/)
  assert.equal(folderDeleteWarning({ name: 'x', promos: [], files: [], placeholders: [] }), 'Delete the empty folder "x"?')
})

test('folderOf', () => {
  assert.equal(folderOf('a/b/c.mdx'), 'a/b')
  assert.equal(folderOf('c.mdx'), '')
})
