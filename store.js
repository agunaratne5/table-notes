// Where edits live.
//  cloud: the page is hosted on Claude and the owner is viewing. Syncs across devices, owner only.
//  local: anywhere else. Same IndexedDB name and shape as v4, so existing saved visits carry over.
const Store = (() => {
  const hosted = !!window.claude?.use
  let mode = 'local', idb, places, assets, downloads, placed = {}, ready = false

  const openLocal = () => new Promise((ok, bad) => {
    const req = indexedDB.open('melbourne-trip', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('guide')
    req.onsuccess = () => ok(req.result)
    req.onerror = bad
  })
  const readLocal = () => new Promise((ok, bad) => {
    const req = idb.transaction('guide').objectStore('guide').get('places')
    req.onsuccess = () => ok(req.result)
    req.onerror = bad
  })
  const writeLocal = next => new Promise((ok, bad) => {
    const tx = idb.transaction('guide', 'readwrite')
    tx.objectStore('guide').put(next, 'places')
    tx.oncomplete = () => ok(next)
    tx.onerror = tx.onabort = bad
  })

  // Edited places come first, newest on top. Everything else keeps the guide's order.
  function arrange(docs) {
    const saved = new Map(docs.filter(d => /^[a-z0-9-]{1,48}$/.test(d.id)).map(d => [d.id, d.data()]))
    placed = Object.fromEntries([...saved].map(([id, d]) => [id, d.at || 0]))
    const front = [...saved.keys()].filter(id => placed[id]).sort((a, b) => placed[b] - placed[a])
    const rest = [...new Set([...seed.map(r => r.id), ...saved.keys()])].filter(id => !placed[id])
    return mergeCatalogue([...front, ...rest].map(id => saved.has(id) ? { ...structuredClone(saved.get(id).row), id } : structuredClone(indexById.get(id))))
  }

  function watchCloud(onRows) {
    return new Promise((ok, bad) => {
      const slow = setTimeout(() => toast('Your saved visits are slow to load. Still trying.'), 10000)
      places.onSnapshot(snap => {
        onRows(arrange(snap.docs))
        if (!snap.metadata.fromCache && !ready) { ready = true; clearTimeout(slow); ok() }
      }, e => { clearTimeout(slow); ready = false; bad(e); toast('Lost the connection to your saved visits. Reopen the page to edit.') })
    })
  }

  async function open(onRows) {
    if (hosted) {
      claude.use('downloads').then(d => downloads = d)
      const [user, db] = await Promise.all([claude.use('user'), claude.use('db')])
      if (db && user && await user.isOwner()) {
        mode = 'cloud'
        places = db.collection('places')
        assets = await claude.use('assets')
        return watchCloud(onRows)
      }
    }
    idb = await openLocal()
    const stored = await readLocal()
    ready = true
    if (stored) onRows(mergeCatalogue(stored))
  }

  async function uploadPhoto(p) {
    if (!p.startsWith('data:')) return p
    if (!assets) throw Error('Photos can’t be added in this view.')
    const bytes = Uint8Array.from(atob(p.split(',')[1]), c => c.charCodeAt(0))
    return '/_blob/' + (await assets.upload(new Blob([bytes], { type: 'image/jpeg' }))).id
  }

  async function save(next, prev, replace = false) {
    if (!ready) throw Error('Still loading your saved visits. Try again in a moment.')
    if (mode === 'local') return writeLocal(next)
    const before = new Map(prev.map(r => [r.id, r])), out = [], now = Date.now()
    for (const [i, r] of next.entries()) {
      if (before.get(r.id) === r) { out.push(r); continue }
      const row = { ...r, photos: [] }
      for (const p of r.photos) row.photos.push(await uploadPhoto(p))
      out.push(row)
      const same = replace && JSON.stringify(row) === JSON.stringify(indexById.get(r.id))
      if (same) { if (r.id in placed) await places.doc(r.id).delete(); continue }
      await places.doc(r.id).set({ row, at: replace ? now - i : i === 0 ? now : placed[r.id] || 0 })
    }
    if (replace) {
      const keep = new Set(next.map(r => r.id))
      for (const id of Object.keys(placed)) if (!keep.has(id)) await places.doc(id).delete()
    }
    return out
  }

  // Backups carry their photos inside the file, wherever the photos are stored.
  async function inlinePhoto(p) {
    if (p.startsWith('data:')) return p
    const img = new Image()
    img.src = p
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.naturalWidth
    c.height = img.naturalHeight
    c.getContext('2d').drawImage(img, 0, 0)
    return c.toDataURL('image/jpeg', .9)
  }
  const exportRows = async rows => Promise.all(rows.map(async r => ({ ...r, photos: await Promise.all(r.photos.map(inlinePhoto)) })))

  async function download(filename, data, type) {
    if (hosted) {
      if (!downloads) { toast('Saving files isn’t available in this view.'); return }
      try { await downloads.save({ filename, data }) }
      catch (e) { if (e.code !== 'declined') toast(e.code === 'host_unavailable' ? 'Open this page in a browser to save files.' : 'Couldn’t save the file. Try again.') }
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([data], { type }))
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }

  return { hosted, open, save, exportRows, download, get mode() { return mode } }
})()
