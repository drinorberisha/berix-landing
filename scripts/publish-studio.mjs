import { constants, copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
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
async function publishFiles(source, target) {
  await mkdir(target, { recursive: true })
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const from = resolve(source, entry.name)
    const to = resolve(target, entry.name)
    if (entry.isDirectory()) await publishFiles(from, to)
    else if (entry.isFile() && to !== index) {
      await copyFile(from, to, constants.COPYFILE_EXCL)
    }
  }
}
await publishFiles(studio, dist)
await copyFile(resolve(studio, 'index.html'), index)

