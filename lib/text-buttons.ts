import { isSafeLinkUrl } from './rich-text-links.ts'

/**
 * A button inside a block of text (owner, 9 Dec 2026). The CMS's text editor
 * has a "Button" item; Tina saves it as one line of the text:
 *
 *     <Button label="Food menu" href="/dining" />
 *
 * with a quote inside a value written as `&#x22;`. This reads that one line
 * and nothing else — any other tag stays plain text, as lib/markdown.tsx has
 * always done. A button with no words, or one that goes somewhere a link
 * could not (lib/rich-text-links.ts isSafeLinkUrl), is left out rather than
 * drawn broken.
 */
export interface TextButton {
  label: string
  href: string
}

const BUTTON_LINE = /^<Button((?:\s+[A-Za-z]+="[^"]*")*)\s*\/>$/
const ATTRIBUTE = /([A-Za-z]+)="([^"]*)"/g

/**
 * `undefined`: the line is not a button at all, so it is read as ordinary
 * text. `null`: it is a button line that cannot be drawn, so it is dropped.
 */
export function readButtonLine(line: string, decode: (text: string) => string): TextButton | null | undefined {
  const match = line.trim().match(BUTTON_LINE)
  if (!match) return undefined
  const values: Record<string, string> = {}
  for (const [, name, value] of (match[1] ?? '').matchAll(ATTRIBUTE)) {
    if (name !== undefined && value !== undefined) values[name] = decode(value).trim()
  }
  const label = values.label ?? ''
  const href = values.href ?? ''
  if (!label || !href || !isSafeLinkUrl(href)) {
    console.error(`[text] a button was left out: ${!label ? 'it has no words' : `"${href}" is not an address it can go to`}`)
    return null
  }
  return { label, href }
}
