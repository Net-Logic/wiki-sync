import { escapeWikiText } from './escape.mjs'

const DOLISTORE = 'https://www.dolistore.com/product.php'

export function downloadLink(page, product) {
  if (page.download) {
    return { url: page.download, label: 'Télécharger' }
  }
  if (product?.id) {
    return { url: `${DOLISTORE}?id=${encodeURIComponent(product.id)}&l=fr`, label: 'Télécharger sur DoliStore' }
  }
  return null
}

function range(label, value) {
  if (!value?.min || !value?.max) {
    return null
  }
  return `'''${label}''' ${escapeWikiText(String(value.min))} à ${escapeWikiText(String(value.max))}`
}

// A card styled by the nl-header rules of MediaWiki:Common.css (site/common.css); without them the lines stack
export function buildHeader({ logoFile, version, product, download }) {
  const compat = [range('Dolibarr', product?.dolibarr), range('PHP', product?.php)].filter(part => part !== null)
  const lines = ['<div class="nl-header">']
  if (logoFile) {
    lines.push(`<div class="nl-header-logo">[[File:${logoFile}|x160px|link=]]</div>`)
  }
  lines.push('<div class="nl-header-body">')
  lines.push(`<div class="nl-header-version">'''Version''' ${escapeWikiText(version)}</div>`)
  if (compat.length) {
    lines.push(`<div class="nl-header-compat">${compat.join(' · ')}</div>`)
  }
  if (download) {
    lines.push(`<div class="nl-header-download">[${download.url.replace(/\]/g, '%5D')} ${download.label}]</div>`)
  }
  lines.push('</div>', '</div>')
  return lines.join('\n')
}
