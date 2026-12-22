/* Second tries for what a dropped connection takes with it (index.html does the same for pictures and style files in the
   page). A failed import() or new Image() is never repeated by the browser, so one lost file used to leave a blank page
   or a gap in a drawing until someone reloaded. */
const WAIT = [400, 1500, 4000, 8000]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// a chunk of the app: its style files are waited for as well, so it never shows without them
export async function chunk(load) {
  for (let i = 0; ; i++) {
    try { return await load() } catch (err) {
      if (i >= WAIT.length) throw err
      await wait(WAIT[i])
      for (let t = 0; window.__plStyles?.size && t < 80; t++) await wait(100)
    }
  }
}

// a picture drawn from script: resolves with the loaded Image, or with null once every try has failed
export async function picture(src) {
  for (let i = 0; ; i++) {
    const im = new Image()
    im.decoding = 'async'
    const ok = await new Promise((res) => { im.onload = () => res(true); im.onerror = () => res(false); im.src = src })
    if (ok) return im
    if (i >= WAIT.length) return null
    await wait(WAIT[i])
  }
}
