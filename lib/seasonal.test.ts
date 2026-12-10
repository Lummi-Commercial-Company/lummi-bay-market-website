import assert from 'node:assert/strict'
import test from 'node:test'
import { liveLook, lookState, looksFrom, toLook } from './seasonal.ts'

const winter = (startsAt?: string, endsAt?: string, active = true) => ({ theme: 'winter' as const, active, startsAt, endsAt })

test('a look shows from the start of its first day to the end of its last, Pacific time', () => {
  const look = winter('12/01/2026', '01/02/2027')
  assert.equal(lookState(look, '2026-11-30 23:59'), 'scheduled')
  assert.equal(lookState(look, '2026-12-01 00:00'), 'live')
  assert.equal(lookState(look, '2027-01-02 23:59'), 'live')
  assert.equal(lookState(look, '2027-01-03 00:00'), 'ended')
})

test('switched off, it does not show whatever the dates say', () => {
  assert.equal(lookState(winter('12/01/2026', '01/02/2027', false), '2026-12-10 12:00'), 'off')
})

test('a date the site cannot read keeps the look off rather than running forever', () => {
  assert.equal(lookState(winter('12/01/2026', '01/32/2027'), '2026-12-10 12:00'), 'off')
})

test('the first live look in list order is the one shown; none live means none', () => {
  const ended = winter('11/01/2026', '11/30/2026')
  const current = winter('12/01/2026', '01/02/2027')
  assert.equal(liveLook([ended, current], '2026-12-10 12:00'), current)
  assert.equal(liveLook([ended], '2026-12-10 12:00'), null)
  assert.equal(liveLook([], '2026-12-10 12:00'), null)
})

test('a row naming a theme this site does not have is skipped; unset "active" means on', () => {
  assert.equal(toLook({ theme: 'fireworks' }), null)
  assert.equal(toLook({}), null)
  assert.deepEqual(toLook({ theme: 'winter', startsAt: ' 12/01/2026 ' }), {
    theme: 'winter',
    active: true,
    startsAt: '12/01/2026',
    endsAt: undefined,
  })
  assert.deepEqual(looksFrom({ seasonal: [{ theme: 'winter' }, { theme: 'nope' }] }).length, 1)
  assert.deepEqual(looksFrom({}), [])
})

test('every look names art that exists in public/, and Veterans Day has nothing falling', async () => {
  const { existsSync } = await import('node:fs')
  const { THEMES } = await import('./seasonal.ts')
  for (const [id, art] of Object.entries(THEMES)) {
    const files: string[] = [...art.falling, art.titleAccent]
    if ('garland' in art) files.push(art.garland)
    if ('footer' in art) files.push(art.footer)
    for (const file of files) {
      assert.ok(file.startsWith(`/seasonal/${id}/`), `${id}: ${file} is outside its own folder`)
      assert.ok(existsSync(new URL(`../public${file}`, import.meta.url)), `${id}: ${file} is missing`)
    }
  }
  assert.equal(THEMES.veterans.falling.length, 0)
})
