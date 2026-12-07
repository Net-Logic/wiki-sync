import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildHeader, downloadLink } from '../src/header.mjs'

const product = { id: 646, dolibarr: { min: 'V20', max: 'V24' }, php: { min: '7.4', max: 8.5 } }

test('download link: page.yml first, then DoliStore, else none', () => {
  assert.deepEqual(downloadLink({ download: 'https://x.y/a.zip' }, product), { url: 'https://x.y/a.zip', label: 'Télécharger' })
  assert.deepEqual(downloadLink({ download: null }, product), { url: 'https://www.dolistore.com/product.php?id=646&l=fr', label: 'Télécharger sur DoliStore' })
  assert.equal(downloadLink({ download: null }, null), null)
})

test('full header: a nl-header card with logo, version, compatibility and download button', () => {
  const header = buildHeader({ logoFile: 'Prune-logo.png', version: '2.0.4', product, download: downloadLink({ download: null }, product) })
  assert.equal(header, [
    '<div class="nl-header">',
    '<div class="nl-header-logo">[[File:Prune-logo.png|x160px|link=]]</div>',
    '<div class="nl-header-body">',
    `<div class="nl-header-version">'''Version''' 2.0.4</div>`,
    `<div class="nl-header-compat">'''Dolibarr''' V20 à V24 · '''PHP''' 7.4 à 8.5</div>`,
    '<div class="nl-header-download">[https://www.dolistore.com/product.php?id=646&l=fr Télécharger sur DoliStore]</div>',
    '</div>',
    '</div>'
  ].join('\n'))
})

test('minimal header: no logo, no product, no download', () => {
  assert.equal(
    buildHeader({ logoFile: null, version: '1.0', product: null, download: null }),
    `<div class="nl-header">\n<div class="nl-header-body">\n<div class="nl-header-version">'''Version''' 1.0</div>\n</div>\n</div>`
  )
})

test('compatibility line with only one of the ranges', () => {
  const header = buildHeader({ logoFile: null, version: '1.0', product: { php: { min: '8.1', max: '8.4' } }, download: null })
  assert.match(header, /<div class="nl-header-compat">'''PHP''' 8\.1 à 8\.4<\/div>/)
})
