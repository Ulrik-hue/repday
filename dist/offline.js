const offlineStatus = document.getElementById('offline')
async function enableOffline() {
  if (!('serviceWorker' in navigator)) {
    offlineStatus.textContent = 'Offline mode unavailable in this browser'
    return
  }
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    function checkUpdate() {
      if (registration.waiting && registration.active) {
        offlineStatus.textContent = 'Update ready · Close and reopen Repday'
      }
    }
    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', checkUpdate)
    })
    await navigator.serviceWorker.ready
    offlineStatus.textContent = '✓ Ready offline'
    checkUpdate()
    window.addEventListener('online', () => registration.update().catch(() => {}))
    navigator.storage?.persist?.().catch(() => {})
  } catch {
    offlineStatus.textContent = 'Offline setup failed · Reload while online'
  }
}
enableOffline()

// Retain the original synchronous log and mirror it in IndexedDB for recovery.
const logDatabase = new Promise((resolve, reject) => {
  const request = indexedDB.open('repday', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('log')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
  request.onblocked = () => reject(new Error('Database blocked'))
})
function logTransaction(db, mode, action) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('log', mode)
    const request = action(tx.objectStore('log'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error)
  })
}
function storageWarning() {
  document.getElementById('storageNote').textContent =
    'Local recovery copy unavailable. Save a backup to Files regularly.'
}
async function mirrorLog() {
  try {
    const db = await logDatabase
    const raw = localStorage.getItem('repday')
    if (raw) await logTransaction(db,'readwrite',store => store.put(raw,'latest'))
  } catch { storageWarning() }
}
async function recoverLog() {
  try {
    const db = await logDatabase
    if (localStorage.getItem('repday')) return mirrorLog()
    const saved = await logTransaction(db,'readonly',store => store.get('latest'))
    if (!saved || localStorage.getItem('repday')) return
    const recovered = readBackup(JSON.stringify({...JSON.parse(saved),repday:1}))
    localStorage.setItem('repday',JSON.stringify(recovered))
    data = recovered
    lastSize()
    render()
    document.getElementById('storageNote').textContent = 'Recovered your log from this device.'
  } catch { storageWarning() }
}
recoverLog()
