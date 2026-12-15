import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useCMS, type ScreenPlugin } from 'tinacms'
import { folderDeleteWarning, folderOf, groupPromoList, type ListedPromo, type PromoFolder, type PromoList } from '../../lib/promo-pages'
import { loadPromotions, StatusTagPill } from './promo-status'

/**
 * "Promo Pages" in the CMS menu (owner, 9 Dec 2026): every promotion, split
 * into an Active box (live, waiting for a place, or starting later) above an
 * Inactive box (ended, switched off, or not showing), each with Edit and
 * Delete; and the folders they are kept in, each with Delete folder, which
 * removes the folder and everything in it after a confirmation listing it.
 *
 * Tina's own list of the collection cannot be grouped and cannot delete a
 * folder, and it has no setting for either, so this is a screen of its own,
 * built only on what Tina supports: a screen plugin, its content API, and the
 * deleteDocument / createFolder mutations its own buttons use. Tina's plain
 * list is still there as "Promo Pages: all files".
 *
 * Grouping and the delete plan are lib/promo-pages.ts, with tests; each
 * promotion's status is lib/promo-status.ts, the same rules the site uses.
 */

const DELETE = `mutation PromoPagesDelete($collection: String, $relativePath: String!) {
  deleteDocument(collection: $collection, relativePath: $relativePath) { __typename }
}`
const CREATE_FOLDER = `mutation PromoPagesFolder($collection: String, $relativePath: String!) {
  createFolder(collection: $collection, relativePath: $relativePath) { __typename }
}`

const FOLDERS = `query PromoPagesFolders($collection: String!, $folder: String) {
  collection(collection: $collection) {
    documents(first: 500, folder: $folder) { edges { node { __typename ... on Folder { path } } } }
  }
}`

const COLLECTION = 'promos'

type Client = { request: (query: string, options: { variables: Record<string, unknown> }) => Promise<unknown> }

/**
 * Every folder, at any depth, as Tina's own list sees them. The content
 * query used for the promotions leaves out the `.gitkeep.mdx` that holds an
 * empty folder open, so this is the only way an empty folder is found.
 */
async function loadFolderNames(client: Client): Promise<string[]> {
  const names: string[] = []
  const queue = ['~']
  while (queue.length) {
    const folder = queue.shift()!
    const data = (await client.request(FOLDERS, { variables: { collection: COLLECTION, folder } })) as {
      collection: { documents: { edges: { node: { __typename: string; path?: string } }[] } }
    }
    for (const { node } of data.collection.documents.edges) {
      if (node.__typename !== 'Folder' || !node.path) continue
      names.push(node.path.replace(/^~\//, ''))
      queue.push(node.path)
    }
  }
  return names
}
const pathFor = (id: string) => id.replace(/\.mdx?$/, '').split('/').map(encodeURIComponent).join('/')
const editHref = (id: string) => `#/collections/edit/${COLLECTION}/${pathFor(id)}`
const folderHref = (name: string) => `#/collections/${COLLECTION}/~/${name.split('/').map(encodeURIComponent).join('/')}`
const NEW_HREF = `#/collections/new/${COLLECTION}/~`
const ALL_FILES_HREF = `#/collections/${COLLECTION}/~`

const ui = {
  button: {
    font: 'inherit',
    fontSize: 13,
    fontWeight: 600,
    padding: '6px 12px',
    borderRadius: 6,
    border: '1px solid #b9c3cf',
    background: '#fff',
    color: '#1f2937',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    whiteSpace: 'nowrap',
  } as React.CSSProperties,
  primary: { background: '#1C4E8F', borderColor: '#1C4E8F', color: '#fff' } as React.CSSProperties,
  danger: { color: '#b42318', borderColor: '#f1b5ae' } as React.CSSProperties,
}

/** One of the two boxes. The coloured band and tint keep the groups apart at a glance. */
function Group({
  title,
  note,
  accent,
  tint,
  promos,
  busy,
  onDelete,
}: {
  title: string
  note: string
  accent: string
  tint: string
  promos: ListedPromo[]
  busy: boolean
  onDelete: (promo: ListedPromo) => void
}) {
  return (
    <section
      aria-label={title}
      style={{ margin: '0 0 24px', border: `1px solid ${accent}55`, borderRadius: 12, overflow: 'hidden', background: '#fff' }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 10,
          flexWrap: 'wrap',
          padding: '12px 16px',
          background: tint,
          borderBottom: `1px solid ${accent}40`,
          borderLeft: `6px solid ${accent}`,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 17, color: '#111827' }}>
          {title} <span style={{ color: accent }}>({promos.length})</span>
        </h3>
        <span style={{ fontSize: 13, color: '#4b5563' }}>{note}</span>
      </header>
      {promos.length === 0 ? (
        <p style={{ margin: 0, padding: '14px 16px', fontSize: 14, color: '#6b7280' }}>None right now.</p>
      ) : (
        promos.map((promo, index) => (
          <div
            key={promo.id}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(120px, auto) 1fr auto',
              gap: 16,
              alignItems: 'center',
              padding: '12px 16px',
              borderTop: index ? '1px solid #eef0f3' : 'none',
            }}
          >
            <div>
              <StatusTagPill status={promo.status} />
            </div>
            <div style={{ minWidth: 0 }}>
              <a href={editHref(promo.id)} style={{ fontSize: 15, fontWeight: 600, color: '#1C4E8F' }}>
                {promo.headline}
              </a>
              {folderOf(promo.id) ? (
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 12,
                    color: '#4b5563',
                    background: '#f3f4f6',
                    borderRadius: 4,
                    padding: '1px 6px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  📁 {folderOf(promo.id)}
                </span>
              ) : null}
              <div style={{ fontSize: 13, color: '#4b5563', marginTop: 3, lineHeight: 1.45 }}>{promo.status.detail}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <a href={editHref(promo.id)} aria-label={`Edit ${promo.headline}`} style={ui.button}>
                Edit
              </a>
              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(promo)}
                aria-label={`Delete ${promo.headline}`}
                style={{ ...ui.button, ...ui.danger }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  )
}

function Folders({
  folders,
  busy,
  onDelete,
  onCreate,
}: {
  folders: PromoFolder[]
  busy: boolean
  onDelete: (folder: PromoFolder) => void
  onCreate: (name: string) => void
}) {
  const [name, setName] = useState('')
  return (
    <section
      aria-label="Folders"
      style={{ margin: '0 0 24px', border: '1px solid #d1d5db', borderRadius: 12, overflow: 'hidden', background: '#fff' }}
    >
      <header style={{ padding: '12px 16px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb', borderLeft: '6px solid #9ca3af' }}>
        <h3 style={{ margin: 0, fontSize: 17, color: '#111827' }}>
          Folders <span style={{ color: '#6b7280' }}>({folders.length})</span>
        </h3>
      </header>
      {folders.map((folder) => (
        <div
          key={folder.name}
          style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderTop: '1px solid #eef0f3', flexWrap: 'wrap' }}
        >
          <span style={{ fontSize: 15, fontWeight: 600, color: '#1f2937' }}>📁 {folder.name}</span>
          <span style={{ fontSize: 13, color: '#6b7280' }}>
            {folder.promos.length === 0 ? 'empty' : `${folder.promos.length} promotion${folder.promos.length === 1 ? '' : 's'}`}
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <a href={folderHref(folder.name)} aria-label={`Open folder ${folder.name}`} style={ui.button}>
              Open
            </a>
            <button
              type="button"
              disabled={busy}
              onClick={() => onDelete(folder)}
              aria-label={`Delete folder ${folder.name}`}
              style={{ ...ui.button, ...ui.danger }}
            >
              Delete folder
            </button>
          </span>
        </div>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const clean = name.trim()
          if (clean) onCreate(clean)
          setName('')
        }}
        style={{ display: 'flex', gap: 8, padding: '12px 16px', borderTop: folders.length ? '1px solid #eef0f3' : 'none' }}
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="New folder name"
          aria-label="New folder name"
          pattern="[A-Za-z0-9_\- ]+"
          title="Letters, numbers, spaces, - and _ only"
          style={{ font: 'inherit', fontSize: 14, padding: '6px 10px', borderRadius: 6, border: '1px solid #b9c3cf', minWidth: 220 }}
        />
        <button type="submit" disabled={busy || !name.trim()} style={ui.button}>
          Add folder
        </button>
      </form>
    </section>
  )
}

function PromoPages() {
  const cms = useCMS()
  const [list, setList] = useState<PromoList | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const client = cms.api.tina as
    | { request: (query: string, options: { variables: Record<string, unknown> }) => Promise<unknown> }
    | undefined

  // Tina's index keeps a folder's entry after its last file is deleted, until
  // it is rebuilt. A folder this screen deleted, and that still has nothing
  // in it, is hidden for the rest of the visit rather than shown as if the
  // delete had failed.
  const removed = useRef<Set<string>>(new Set())

  const load = useCallback(async () => {
    setError(null)
    try {
      if (!client) throw new Error('no content API')
      const [{ rows, allPaths }, folderNames] = await Promise.all([loadPromotions(client), loadFolderNames(client)])
      const grouped = groupPromoList(rows, allPaths, folderNames)
      setList({
        ...grouped,
        folders: grouped.folders.filter(
          (folder) =>
            folder.files.length > 0 ||
            ![...removed.current].some((gone) => folder.name === gone || folder.name.startsWith(`${gone}/`))
        ),
      })
    } catch {
      setError('The promotions could not be loaded just now. Try again in a moment.')
    }
  }, [client])

  useEffect(() => {
    void load()
  }, [load])

  /** Deletes the files in order and stops at the first failure, saying what is left. */
  const deleteFiles = useCallback(
    async (files: string[], what: string, placeholders: string[] = [], folder?: string) => {
      if (!client) return
      setBusy(what)
      setError(null)
      let done = 0
      try {
        for (const relativePath of files) {
          await client.request(DELETE, { variables: { collection: COLLECTION, relativePath } })
          done++
        }
        // A folder made outside the CMS may have no placeholder: nothing to
        // find is fine. If one really stays, the folder is still listed after
        // the reload below, which says so.
        for (const relativePath of placeholders) {
          await client.request(DELETE, { variables: { collection: COLLECTION, relativePath } }).catch(() => undefined)
        }
        if (folder) removed.current.add(folder)
        cms.alerts.success(`Deleted ${what}.`)
      } catch {
        setError(
          `Deleting ${what} stopped after ${done} of ${files.length} file${files.length === 1 ? '' : 's'}. Nothing else was changed — check the list below and try again.`
        )
      } finally {
        setBusy(null)
        await load()
      }
    },
    [client, cms, load]
  )

  const onDeletePromo = (promo: ListedPromo) => {
    if (window.confirm(`Delete the promotion "${promo.headline}"?\n\nThis can't be undone from the CMS.`)) {
      void deleteFiles([promo.id], `"${promo.headline}"`)
    }
  }
  const onDeleteFolder = (folder: PromoFolder) => {
    if (window.confirm(folderDeleteWarning(folder))) void deleteFiles(folder.files, `the folder "${folder.name}"`, folder.placeholders, folder.name)
  }
  const onCreateFolder = async (name: string) => {
    if (!client) return
    setBusy(`folder ${name}`)
    try {
      await client.request(CREATE_FOLDER, { variables: { collection: COLLECTION, relativePath: name } })
      removed.current.delete(name)
      cms.alerts.success(`Created the folder "${name}".`)
    } catch {
      setError(`The folder "${name}" could not be created. Try a different name.`)
    } finally {
      setBusy(null)
      await load()
    }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1000, fontFamily: 'inherit' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', margin: '0 0 6px' }}>
        <h2 style={{ fontSize: 24, margin: 0, color: '#b45309', marginRight: 'auto' }}>Promo Pages</h2>
        <a href={NEW_HREF} style={{ ...ui.button, ...ui.primary }}>
          + Add promotion
        </a>
        <button type="button" onClick={() => void load()} disabled={Boolean(busy)} style={ui.button}>
          Check again
        </button>
      </div>
      <p style={{ margin: '0 0 20px', color: '#4b5563', fontSize: 14, lineHeight: 1.5, maxWidth: '72ch' }}>
        Active promotions are live now or starting later; inactive ones have ended, are switched off, or need fixing.
        Worked out from the dates, in Pacific time, each time this page loads. The plain file list is under{' '}
        <a href={ALL_FILES_HREF}>Promo Pages: all files</a>.
      </p>
      {busy ? (
        <p role="status" style={{ color: '#1C4E8F', fontSize: 14 }}>
          Working on {busy}…
        </p>
      ) : null}
      {error ? (
        <p role="alert" style={{ color: '#b42318', fontSize: 14 }}>
          {error}
        </p>
      ) : null}
      {list === null && !error ? <p>Loading…</p> : null}
      {list ? (
        <>
          <Group
            title="Active"
            note="Live, waiting for a place, or scheduled to start"
            accent="#1f7a45"
            tint="#effaf3"
            promos={list.active}
            busy={Boolean(busy)}
            onDelete={onDeletePromo}
          />
          <Group
            title="Inactive"
            note="Ended, switched off, or not showing"
            accent="#6b7280"
            tint="#f6f7f9"
            promos={list.inactive}
            busy={Boolean(busy)}
            onDelete={onDeletePromo}
          />
          <Folders folders={list.folders} busy={Boolean(busy)} onDelete={onDeleteFolder} onCreate={(name) => void onCreateFolder(name)} />
        </>
      ) : null}
    </div>
  )
}

function PromoPagesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="3" y="4" width="18" height="7" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" opacity=".5" />
    </svg>
  )
}

export const PromoPagesScreen: ScreenPlugin = {
  __type: 'screen',
  name: 'Promo Pages',
  Component: () => <PromoPages />,
  Icon: PromoPagesIcon,
  layout: 'fullscreen',
  navCategory: 'Site',
}
