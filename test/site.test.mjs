import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadHome } from '../src/home.mjs'

// MediaWiki:Sidebar is pasted by hand: it must keep listing every module card of the home page
test('site/sidebar.wiki links every page of home/accueil.yml', () => {
  const sidebar = readFileSync(new URL('../site/sidebar.wiki', import.meta.url), 'utf8')
  const links = new Set(sidebar.split('\n').filter(line => line.startsWith('** ')).map(line => line.slice(3).split('|')[0]))
  const home = loadHome(new URL('../home/accueil.yml', import.meta.url).pathname)
  const missing = home.groups.flatMap(group => group.modules.map(module => module.page)).filter(page => !links.has(page))
  assert.deepEqual(missing, [])
})

test('site/group-user.css shows again what site/common.css hides from visitors', () => {
  const common = readFileSync(new URL('../site/common.css', import.meta.url), 'utf8')
  const groupUser = readFileSync(new URL('../site/group-user.css', import.meta.url), 'utf8')
  const hidden = common.match(/((?:#p-[a-z]+,?\s*)+)\{\s*display:\s*none;\s*\}/)[1].match(/#p-[a-z]+/g)
  for (const id of hidden) {
    assert.match(groupUser, new RegExp(`body ${id}\\b`), `${id} is not shown again for logged-in users`)
  }
})

test('site/group-user.css shows again what site/vector-2022.css hides from visitors', () => {
  const v22 = readFileSync(new URL('../site/vector-2022.css', import.meta.url), 'utf8')
  const groupUser = readFileSync(new URL('../site/group-user.css', import.meta.url), 'utf8')
  const rule = v22.match(/\/\* Masqué aux visiteurs \*\/\s*([^{]+)\{\s*display:\s*none;\s*\}/)
  assert.ok(rule, 'no "Masqué aux visiteurs" rule in site/vector-2022.css')
  const selectors = rule[1].split(',').map(s => s.trim()).filter(Boolean)
  assert.ok(selectors.includes('#p-associated-pages'))
  assert.ok(selectors.includes('#vector-page-tools-dropdown'))
  for (const s of selectors) {
    assert.ok(groupUser.includes(`body ${s}`), `${s} is not shown again for logged-in users`)
  }
})

// common.css gives table.wikitable `overflow: hidden` (rounded corners): on narrow screens it must scroll instead
test('site/vector-2022.css lets wikitables scroll on narrow screens', () => {
  const v22 = readFileSync(new URL('../site/vector-2022.css', import.meta.url), 'utf8')
  const narrow = v22.match(/@media \(max-width: 720px\) \{([\s\S]*?)\n\}/)
  assert.ok(narrow, 'no narrow-screen block in site/vector-2022.css')
  assert.match(narrow[1], /\.mw-body-content table\.wikitable\s*\{[^}]*overflow-x:\s*auto;/)
})

// Vector 2022 draws its own grey line under the title bar, below the red rule of #firstHeading from common.css
test('site/vector-2022.css leaves a single rule under the page title', () => {
  const v22 = readFileSync(new URL('../site/vector-2022.css', import.meta.url), 'utf8')
  assert.match(v22, /\.vector-page-titlebar::after\s*\{\s*display:\s*none;\s*\}/)
})
