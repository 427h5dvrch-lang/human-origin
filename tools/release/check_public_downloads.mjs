// Run from the repository root with Node 20+.
// node tools/release/check_public_downloads.mjs [directory of GitHub release JSON snapshots]
// Reads only public metadata and the local checkout. No credentials or installer execution.
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const repo = '427h5dvrch-lang/human-origin'
const root = 'https://github.com/' + repo
const targets = [
  ['v0.3.8', 'HumanOrigin_0.3.8_aarch64.dmg', 'macOS 0.3.8', 'HumanOrigin 0.3.8 · DMG', 'HumanOrigin 0.3.8 for Apple silicon Macs'],
  ['v0.3.7', 'HumanOrigin_0.3.7_x64-setup.exe', 'Windows 0.3.7', 'HumanOrigin 0.3.7 · EXE', '0.3.7 for Windows x64'],
  ['vscode-0.1.6', 'humanorigin-vscode-0.1.6.vsix', 'VS Code', 'Télécharger l’aperçu 0.1.6 pour macOS · Download the macOS preview']
]
export async function check(readme, kit, lookup) {
  const links = [...readme.matchAll(/\[([^\]\n]+)\]\(([^)\n]+)\)/g)]
  function checkLink(label, url) {
    assert.deepEqual(links.filter(m => m[1] === label).map(m => m[2]), [url], label)
  }
  const orderedHashes = []
  for (const [tag, filename, platform, ...labels] of targets) {
    const release = await lookup(tag)
    assert.equal(release.tag_name, tag)
    assert.equal(release.draft, false)
    const assets = release.assets.filter(a => a.name === filename)
    assert.equal(assets.length, 1, filename)
    const [asset] = assets
    const url = root + '/releases/download/' + tag + '/' + filename
    assert.equal(asset.state, 'uploaded')
    assert.equal(asset.browser_download_url, url)
    assert.match(asset.digest, /^sha256:[a-f0-9]{64}$/)
    for (const label of labels) checkLink(label, url)
    const hash = '`' + asset.digest.slice(7) + '`'
    if (platform === 'VS Code') orderedHashes.push(hash)
    const line = platform === 'VS Code' ? 'SHA-256 · ' + hash : '| ' + platform + ' | ' + hash + ' |'
    assert.ok(readme.split('\n').includes(line), platform + ' digest')
  }
  assert.equal(links.filter(m => m[2].includes('/releases/download/')).length, 5)
  const zip = 'downloads/HumanOrigin-Verify-VSCode.zip'
  checkLink('Télécharger les quatre fichiers · Download the four files (ZIP)', root + '/raw/refs/heads/main/' + zip)
  const digest = createHash('sha256').update(kit).digest('hex')
  orderedHashes.push('`' + digest + '`')
  assert.deepEqual(readme.split('\n').filter(l => l.startsWith('SHA-256 · ')), orderedHashes.map(h => 'SHA-256 · ' + h))
}
async function release(tag) {
  const dir = process.argv[2]
  if (dir) return JSON.parse(await readFile(join(dir, tag + '.json'), 'utf8'))
  const res = await fetch('https://api.github.com/repos/' + repo + '/releases/tags/' + tag, {
    redirect: 'error', signal: AbortSignal.timeout(15000)
  })
  assert.ok(res.ok, 'GitHub ' + res.status)
  return res.json()
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await check(await readFile('README.md', 'utf8'), await readFile('downloads/HumanOrigin-Verify-VSCode.zip'), release)
  console.log('OK · macOS, Windows x64, VS Code, ZIP')
}
