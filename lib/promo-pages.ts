import type { PromoStatus, StatusTag } from './promo-status.ts'

/**
 * The CMS "Promo Pages" screen (owner, 9 Dec 2026): promotions split into
 * Active — live, live but waiting for a place, or scheduled to start — and
 * Inactive — ended, switched off, or not showing because something needs
 * fixing; plus the folders they are kept in, each of which can be deleted
 * with everything in it.
 *
 * Pure, so it can be tested. The screen is tina/fields/promo-pages.tsx; the
 * status of each promotion comes from lib/promo-status.ts, the same rules the
 * site and the Promotion Status screen use.
 */

const ACTIVE: ReadonlySet<StatusTag> = new Set(['live', 'waiting', 'scheduled'])

export function isActive(tag: StatusTag): boolean {
  return ACTIVE.has(tag)
}

export interface ListedPromo {
  /** Path inside content/promos, folder and all: `6th_Anniversary/a-game.mdx`. */
  id: string
  headline: string
  status: PromoStatus
}

/** `6th_Anniversary/a-game.mdx` → `6th_Anniversary`; a top-level file → ''. */
export function folderOf(path: string): string {
  return path.split('/').slice(0, -1).join('/')
}

/** A file Tina writes to hold a folder open, or any other dot-file: not a promotion. */
export function isPlaceholder(path: string): boolean {
  return (path.split('/').pop() ?? '').startsWith('.')
}

export interface PromoFolder {
  name: string
  /** The promotions inside it (and inside any folder within it). */
  promos: ListedPromo[]
  /** The promotion files to delete to remove the folder. */
  files: string[]
  /**
   * The `.gitkeep.mdx` files Tina writes to hold a folder open, deepest
   * first. A folder made outside the CMS may not have one, so deleting these
   * is allowed to find nothing; they go last, so the folder never looks empty
   * — and so disappears from the CMS — while its promotions still exist.
   */
  placeholders: string[]
}

export interface PromoList {
  active: ListedPromo[]
  inactive: ListedPromo[]
  folders: PromoFolder[]
}

/**
 * `promos` arrive in the order describeAll() gives them (live first, as the
 * site orders them), and keep it within each group. `paths` is every
 * promotion file; `folderNames` is every folder Tina lists, at any depth —
 * Tina's content query leaves out the `.gitkeep.mdx` that holds an empty
 * folder open, so a folder with no promotion in it is known only from there,
 * and it still has to be listed and deletable.
 */
export function groupPromoList(promos: ListedPromo[], paths: string[], folderNames: string[] = []): PromoList {
  const names = new Set<string>()
  for (const path of [...paths, ...folderNames.map((name) => `${name}/x`)]) {
    // Every level: a/b/x.mdx makes folders a and a/b.
    const parts = folderOf(path).split('/').filter(Boolean)
    for (let i = 1; i <= parts.length; i++) names.add(parts.slice(0, i).join('/'))
  }
  const inside = (name: string, path: string) => path.startsWith(`${name}/`)
  const depth = (name: string) => name.split('/').length
  const folders = [...names]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({
      name,
      promos: promos.filter((promo) => inside(name, promo.id)),
      files: paths.filter((path) => inside(name, path) && !isPlaceholder(path)),
      placeholders: [...names]
        .filter((other) => other === name || inside(name, other))
        .sort((a, b) => depth(b) - depth(a) || a.localeCompare(b))
        .map((folder) => `${folder}/.gitkeep.mdx`),
    }))
  return {
    active: promos.filter((promo) => isActive(promo.status.tag)),
    inactive: promos.filter((promo) => !isActive(promo.status.tag)),
    folders,
  }
}

/** The sentence the delete-folder confirmation shows. */
export function folderDeleteWarning(folder: PromoFolder): string {
  const count = folder.promos.length
  if (count === 0) return `Delete the empty folder "${folder.name}"?`
  const list = folder.promos.map((promo) => `  • ${promo.headline}`).join('\n')
  return `Delete the folder "${folder.name}" and the ${count === 1 ? 'promotion' : `${count} promotions`} in it?\n\n${list}\n\nThis can't be undone from the CMS.`
}
