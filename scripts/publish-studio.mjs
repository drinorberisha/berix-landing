import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(root, 'dist')
const index = resolve(dist, 'index.html')

// Vite's HTML and hashed assets belong to the React routes. Keep the shell
// available as the Pages fallback and on every directly addressable route.
const shell = (await readFile(index, 'utf8'))
  .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />')
  .replace(/<title>.*?<\/title>/, '<title>Berix Systems</title>')

await writeFile(resolve(dist, '404.html'), shell)
const routes = ['admin', 'admin/login', 'admin/dashboard', 'admin/invoices',
  'admin/proposals', 'admin/contracts', 'motion-studies']
for (const route of routes) {
  const folder = resolve(dist, route)
  await mkdir(folder, { recursive: true })
  await writeFile(resolve(folder, 'index.html'), shell)
}

// Merge the static homepage with the Vite output, rejecting asset collisions.
const studio = resolve(root, 'studio')
await cp(studio, dist, {
  recursive: true, force: false, errorOnExist: true,
  filter: src => src !== resolve(studio, 'index.html')
})
await writeFile(index, await readFile(resolve(studio, 'index.html')))

