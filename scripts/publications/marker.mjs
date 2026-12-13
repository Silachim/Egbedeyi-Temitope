import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const snapshot = await readFile(new URL('../../src/data/publicationsAuto.json',import.meta.url))
await writeFile(new URL('../../dist/publication-sync-version.txt',import.meta.url),
  createHash('sha256').update(snapshot).digest('hex')+'\n')
