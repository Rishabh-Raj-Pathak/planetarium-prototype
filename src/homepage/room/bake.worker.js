import { bake } from './bake.js'

self.onmessage = ({ data }) => {
  for (const m of bake(data)) if (m) { const { send, ...rest } = m; self.postMessage(rest, send) }
  self.close()
}
