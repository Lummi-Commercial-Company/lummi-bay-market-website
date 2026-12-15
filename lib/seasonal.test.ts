import assert from 'node:assert/strict'
import test from 'node:test'
import { liveLook, lookState, looksFrom, toLook } from './seasonal.ts'

const winter = (startsAt?: string, endsAt?: string, active = true) => ({
  theme: 'winter' as const,
  active,
  startsAt,
  endsAt,
})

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
    if ('fallingSmall' in art) files.push(art.fallingSmall)
    if ('fireworks' in art) files.push(...art.fireworks)
    if ('luck' in art) files.push(art.luck.clover, art.luck.sparkle)
    for (const file of files) {
      assert.ok(file.startsWith(`/seasonal/${id}/`), `${id}: ${file} is outside its own folder`)
      assert.ok(existsSync(new URL(`../public${file}`, import.meta.url)), `${id}: ${file} is missing`)
    }
  }
  assert.equal(THEMES.veterans.falling.length, 0)
})

test('snow is already on screen when it arrives: every flake starts part-way down, sizes vary widely', async () => {
  const { THEMES, fallingLayout } = await import('./seasonal.ts')
  const flakes = fallingLayout(THEMES.winter)
  assert.equal(flakes.length, 48)
  for (const flake of flakes) {
    assert.ok(flake.delay < 0, `delay ${flake.delay} should be negative`)
    assert.ok(-flake.delay < flake.duration, 'starts within its first fall')
    assert.ok(flake.size >= 6 && flake.size <= 32)
  }
  const sizes = flakes.map((flake) => flake.size)
  assert.ok(Math.min(...sizes) <= 8 && Math.max(...sizes) >= 26, `sizes ${Math.min(...sizes)}–${Math.max(...sizes)}`)
  assert.ok(
    flakes.some((flake) => flake.image.endsWith('snow-dot.svg')),
    'the smallest are soft dots'
  )
  for (const blue of ['navy', 'ocean', 'sky', 'ice'])
    assert.ok(
      flakes.some((flake) => flake.image.endsWith(`snowflake-${blue}.svg`)),
      `some flakes are ${blue}`
    )
  // Other looks keep their defaults.
  assert.equal(fallingLayout(THEMES.halloween).length, 22)
  assert.equal(fallingLayout(THEMES.veterans).length, 0)
})

test('some winter snow drifts: slower, swaying; the rest falls straight', async () => {
  const { THEMES, fallingLayout } = await import('./seasonal.ts')
  const flakes = fallingLayout(THEMES.winter)
  const drifters = flakes.filter((flake) => flake.sway > 0)
  assert.equal(drifters.length, Math.round(48 * 0.4))
  for (const flake of drifters) {
    assert.ok(flake.duration >= 20, 'a drifter falls slowly')
    assert.ok(flake.swayPeriod > 0)
  }
  const straight = flakes.filter((flake) => flake.sway === 0)
  assert.ok(Math.max(...straight.map((flake) => flake.duration)) < Math.min(...drifters.map((flake) => flake.duration)))
  // Phones draw every other flake; they keep about the same share of drifters.
  const phone = flakes.filter((_, index) => index % 2 === 0).filter((flake) => flake.sway > 0).length
  assert.ok(Math.abs(phone - drifters.length / 2) <= 1, `phone drifters ${phone}`)
  // Looks without drifters are unchanged.
  assert.ok(fallingLayout(THEMES.halloween).every((flake) => flake.sway === 0))
})

test("the 4th of July shoots fireworks up; St. Patrick's plays the lucky-clover scene; nothing rains on either", async () => {
  const { THEMES, fireworksLayout, motionOf } = await import('./seasonal.ts')
  assert.equal(motionOf(THEMES.july4), 'fireworks')
  assert.equal(motionOf(THEMES.stpatricks), 'luck')
  assert.equal(motionOf(THEMES.winter), 'fall')
  assert.equal(motionOf(THEMES.veterans), 'none')
  assert.equal(THEMES.july4.falling.length, 0)
  assert.equal(THEMES.stpatricks.falling.length, 0)
  const rockets = fireworksLayout(THEMES.july4)
  assert.equal(rockets.length, 8)
  for (const rocket of rockets) {
    assert.ok(rocket.top >= 12 && rocket.top <= 42, 'bursts in the upper part of the screen')
    assert.ok(rocket.left >= 8 && rocket.left <= 92)
  }
  assert.ok(rockets[0]!.delay < 1, 'the first goes up at once')
  assert.equal(fireworksLayout(THEMES.winter).length, 0)
})

test("New Year's confetti mostly flutters; St. Patrick's clovers sprout across the whole bottom edge", async () => {
  const { THEMES, fallingLayout, luckLayout, motionOf } = await import('./seasonal.ts')
  assert.equal(motionOf(THEMES.newyear), 'fall')
  const confetti = fallingLayout(THEMES.newyear)
  assert.equal(confetti.length, 40)
  assert.equal(confetti.filter((piece) => piece.sway > 0).length, 24)
  assert.equal(Object.keys(THEMES)[0], 'newyear', 'calendar order starts with New Year')
  const sprouts = luckLayout(THEMES.stpatricks)
  assert.equal(sprouts.length, 8)
  const lefts = sprouts.map((sprout) => sprout.left)
  assert.ok(Math.min(...lefts) < 15 && Math.max(...lefts) > 85, `spread ${Math.min(...lefts)}–${Math.max(...lefts)}`)
  assert.deepEqual(
    [...lefts].sort((a, b) => a - b),
    lefts,
    'left to right'
  )
  assert.equal(luckLayout(THEMES.winter).length, 0)
})
