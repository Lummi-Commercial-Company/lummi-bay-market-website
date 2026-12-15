import assert from 'node:assert/strict'
import test from 'node:test'
import { readButtonLine } from './text-buttons.ts'

const decode = (text: string) => text.replace(/&#x22;/g, '"').replace(/&amp;/g, '&')

test('reads the line Tina writes for a button', () => {
  assert.deepEqual(readButtonLine('<Button label="Food menu" href="/dining" />', decode), { label: 'Food menu', href: '/dining' })
})

test('the attributes can come in either order, and quotes in the words are decoded', () => {
  assert.deepEqual(readButtonLine('<Button href="tel:+13603802049" label="Call &#x22;us&#x22; & more" />', decode), {
    label: 'Call "us" & more',
    href: 'tel:+13603802049',
  })
})

test('ordinary text and other tags are not buttons', () => {
  assert.equal(readButtonLine('Some words <Button label="x" href="/y" /> in a sentence', decode), undefined)
  assert.equal(readButtonLine('<Image src="/a.jpg" />', decode), undefined)
  assert.equal(readButtonLine('Just words.', decode), undefined)
})

test('a button with no words, no address or an unsafe address is dropped, not drawn', () => {
  assert.equal(readButtonLine('<Button href="/dining" />', decode), null)
  assert.equal(readButtonLine('<Button label="Menu" />', decode), null)
  assert.equal(readButtonLine('<Button label="Menu" href="javascript:alert(1)" />', decode), null)
  assert.equal(readButtonLine('<Button />', decode), null)
})
