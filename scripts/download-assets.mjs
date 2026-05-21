/**
 * Download Figma MCP asset URLs into public/images for local hosting.
 * Re-run when URLs expire, or replace files manually with your own photos.
 */
import { mkdir, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'images')

/** @type {Record<string, string>} */
const FILES = {
  'brand/logo.png': 'https://www.figma.com/api/mcp/asset/c7410dc8-36dc-4830-87c6-bc6db4c71938',
  'brand/logo-raised.png': 'https://www.figma.com/api/mcp/asset/8036597a-4d9b-455b-a377-9ae8c924415d',
  'brand/logo-welcome.png': 'https://www.figma.com/api/mcp/asset/c0f7ee4a-bb00-4195-8e82-d4a5a0ee0379',
  'brand/logo-small.png': 'https://www.figma.com/api/mcp/asset/01294554-fa75-4561-a070-953021982015',
  'brand/footer-logo.png': 'https://www.figma.com/api/mcp/asset/1e024059-ba4c-49c0-b22c-d5220fa8bc9c',
  'brand/signup-logo.png': 'https://www.figma.com/api/mcp/asset/18002a87-63bd-413b-aa0d-0c00941d255d',
  'brand/login-logo.png': 'https://www.figma.com/api/mcp/asset/07083088-1e5a-4bab-b915-477570aa5800',
  'bins/scan-bin-photo-1.jpg': 'https://www.figma.com/api/mcp/asset/35e09dd8-0ae5-47b3-a449-772888fb0a38',
  'bins/scan-bin-photo-2.jpg': 'https://www.figma.com/api/mcp/asset/ea5f83c4-6e5f-463b-9588-f54d18fa02bc',
  'bins/scan-bin-photo-3.jpg': 'https://www.figma.com/api/mcp/asset/6bb0bb21-8230-44a2-ac73-c844b74073af',
  'bins/scan-bin-photo-4.jpg': 'https://www.figma.com/api/mcp/asset/f4aa865d-badf-4eba-9761-f42ebb0bb11d',
  'bins/scan-bin-card.png': 'https://www.figma.com/api/mcp/asset/60823d27-242d-4f39-8a26-d6617c624cc5',
  'profile/profile-photo.jpg': 'https://www.figma.com/api/mcp/asset/8ac5fa0b-7e38-4de0-9b1c-dbc814ac0f38',
  'profile/profile-edit.png': 'https://www.figma.com/api/mcp/asset/b557ebaf-63eb-4e39-927d-23257c46d823',
  'avatars/avatar-1.png': 'https://www.figma.com/api/mcp/asset/67421f30-dff4-4384-97c4-b9565b451dcf',
  'avatars/avatar-2.png': 'https://www.figma.com/api/mcp/asset/d3c00fe4-798d-4252-9cf6-2eeaf7a8d16a',
  'avatars/avatar-3.png': 'https://www.figma.com/api/mcp/asset/175317c0-05b2-4c64-902f-8e9f78a6489c',
  'ui/info.png': 'https://www.figma.com/api/mcp/asset/40090e46-35d8-4842-9198-99328840cc43',
  'ui/scan-info.png': 'https://www.figma.com/api/mcp/asset/d95d6853-79ae-40a9-98be-fb4447e01b47',
  'ui/points-ring.png': 'https://www.figma.com/api/mcp/asset/09ee4ab5-f95b-4bdd-9d22-68ddefb44bdc',
  'ui/points-pink-half.png': 'https://www.figma.com/api/mcp/asset/b52c4892-994d-4b0c-b4c1-a7e2da0e7534',
  'ui/arrow.png': 'https://www.figma.com/api/mcp/asset/7e8b3fb4-4739-4638-bd92-05c51b7d5c27',
  'ui/camera-btn.png': 'https://www.figma.com/api/mcp/asset/f924fc37-e9bb-417f-a23b-fbc915c160da',
  'ui/camera-icon.png': 'https://www.figma.com/api/mcp/asset/4766907c-cb73-42c2-96ea-49649bd47390',
  'ui/lock.png': 'https://www.figma.com/api/mcp/asset/502d7723-f171-48db-9ec7-48eedf9f0516',
  'ui/login-lock.png': 'https://www.figma.com/api/mcp/asset/e5faf866-bd3f-4e0f-88a0-21d7061e5b55',
  'footer/icon-sunrise.png': 'https://www.figma.com/api/mcp/asset/189bd779-21da-4ae5-80cf-b667be0bcc30',
  'footer/icon-map.png': 'https://www.figma.com/api/mcp/asset/fcf3329d-082b-4383-9b7e-bc386b7fda37',
  'footer/icon-dice.png': 'https://www.figma.com/api/mcp/asset/05d5413f-2a76-4e64-83e4-067727c3cd6a',
  'footer/icon-settings.png': 'https://www.figma.com/api/mcp/asset/81fd21ae-ada7-4ee5-88f3-de729d070e38',
  'social/apple.png': 'https://www.figma.com/api/mcp/asset/8a69ba0c-d398-429e-94ef-b7359828f6c5',
  'social/google.png': 'https://www.figma.com/api/mcp/asset/22665e59-85f1-436c-8b6c-627fa4580e9d',
  'social/facebook.png': 'https://www.figma.com/api/mcp/asset/32ab9a94-9a4c-4851-8a82-470aa59ad068',
  'map/background.jpg': 'https://www.figma.com/api/mcp/asset/314031a4-a8b2-4833-a262-aab301b2b59b',
  'map/entrance-logo.png': 'https://www.figma.com/api/mcp/asset/ed020cb4-0a45-4f55-b417-2bda06c65fe1',
  'map/entrance-marker.png': 'https://www.figma.com/api/mcp/asset/7ca1feee-47c6-4a62-8f54-bab3e82219b4',
  'map/trash-icon.png': 'https://www.figma.com/api/mcp/asset/757aedca-5f91-4c00-91c8-11fc2727524c',
  'map/trash-icon-active.png': 'https://www.figma.com/api/mcp/asset/29fe036f-8036-486e-96d1-4c1829ccc4fb',
  'map/bin-marker.png': 'https://www.figma.com/api/mcp/asset/9e51afd4-2b26-4594-b27c-6412140bfca2',
  'events/filter.png': 'https://www.figma.com/api/mcp/asset/b2a7bc1c-4ea1-4c1e-9413-362a600698f0',
  'events/perforation.png': 'https://www.figma.com/api/mcp/asset/d03c48df-7743-4186-b7d4-ddd909961182',
  'events/card-logo.png': 'https://www.figma.com/api/mcp/asset/eed65285-78b5-4d90-a873-5e69898b0942',
  'events/heart.png': 'https://www.figma.com/api/mcp/asset/00ebf852-c289-416c-91a5-83e9c52077ff',
  'events/heart-outline.png': 'https://www.figma.com/api/mcp/asset/9dae2f5c-3bc9-4e97-97d0-177586818ca6',
  'discounts/corner.png': 'https://www.figma.com/api/mcp/asset/97dc58b5-9b83-4d62-8742-b53761b109ff',
  'discounts/dot.png': 'https://www.figma.com/api/mcp/asset/197f849f-b0dd-4906-b3ad-9d1c8534b511',
  'discounts/divider.png': 'https://www.figma.com/api/mcp/asset/d3d9c83b-63d5-44c5-8c90-a513343d8498',
  'discounts/info.png': 'https://www.figma.com/api/mcp/asset/430d4b6a-acf6-4613-8886-d91ea4efad8a',
  'discounts/barcode.png': 'https://www.figma.com/api/mcp/asset/40d652d0-fc40-41b1-b588-d425528408b9',
  'discounts/barcode-data.png': 'https://www.figma.com/api/mcp/asset/eb2a83b4-4cf3-45f1-b748-2f70fd9cc151',
  'discounts/lock.png': 'https://www.figma.com/api/mcp/asset/0e8015e3-b7b8-48a0-98e9-541d9492e779',
}

async function download(relPath, url) {
  const dest = join(outDir, relPath)
  await mkdir(dirname(dest), { recursive: true })
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${relPath}: HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(dest, buf)
  console.log('ok', relPath, buf.length)
}

let ok = 0
let fail = 0
for (const [rel, url] of Object.entries(FILES)) {
  try {
    await download(rel, url)
    ok++
  } catch (err) {
    console.error('fail', rel, err.message)
    fail++
  }
}
console.log(`done: ${ok} ok, ${fail} failed`)
