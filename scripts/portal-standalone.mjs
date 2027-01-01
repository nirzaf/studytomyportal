/** Prepare the existing flat Portal Docker dependency context.
 * Both shared source packages live under the same /app root at build time.
 * The standalone lock remains separate from the developer workspace lock.
 */
import { readFileSync, writeFileSync } from 'node:fs'
const file = process.argv[2] ?? 'package.json'
const manifest = JSON.parse(readFileSync(file, 'utf8'))
manifest.workspaces = ['.studytomy-shared/tomy', '.studytomy-shared/ui']
writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n')
