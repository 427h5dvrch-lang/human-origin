import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { check } from '../check_public_downloads.mjs'

const readme = await readFile('README.md', 'utf8')
const kit = await readFile('downloads/HumanOrigin-Verify-VSCode.zip')
const windows = 'HumanOrigin_0.3.7_x64-setup.exe'
const wrong = 'HumanOrigin_0.3.7_aarch64.dmg'
const exeHash = 'b362065dd1a84313666934d715cc999f88c9c3e7c669fc04a466ac7d0f2ac580'
const dmgHash = 'ad2f641532425d283299e61706ada42d02b587f130f732ed1db695f22cb51669'
const dir = new URL('./snapshots/', import.meta.url)
const lookup = async tag => JSON.parse(await readFile(new URL(tag + '.json',dir),'utf8'))

test('Published links, platform-specific hashes and ZIP', async () => check(readme, kit, lookup))
for (const [label, changed] of [
  ['Both Windows links and the matching wrong DMG hash',readme.replaceAll(windows,wrong).replace(exeHash,dmgHash)],
  ['Only the French link',readme.replace(windows,wrong)],
  ['Only the English link',readme.replace('Windows x64](', 'Windows x64](wrong-')],
  ['Only the Windows checksum',readme.replace(exeHash,dmgHash)],
  ['Duplicate download',readme + '\n' + readme.split('\n').find(l=>l.includes(windows))],
  ['Extension link',readme.replace('.vsix)', '.zip)')],
  ['Extension digest',readme.replace(/SHA-256 · `[a-f0-9]{64}`/,'missing')]
]) test('Reject ' + label, async () => {
  assert.notEqual(changed, readme)
  await assert.rejects(check(changed, kit, lookup), {name:'AssertionError'})
})
test('Reject a changed archive', async () => {
  await assert.rejects(check(readme, Buffer.concat([kit,Buffer.of(1)]), lookup), {name:'AssertionError'})
})
test('Reject a draft', async () => {
  await assert.rejects(check(readme, kit, async t => ({...(await lookup(t)),draft:true})), {name:'AssertionError'})
})
