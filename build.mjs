// Run with Node 20 or later. No third party packages, bundler, or remote assets.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { orbit } from './src/art.mjs'
const home = dirname(fileURLToPath(import.meta.url))
const read = file => readFileSync(resolve(home, 'src', file), 'utf8').trim()
const svg = source => 'url("data:image/svg+xml;base64,' + Buffer.from(source).toString('base64') + '")'
const css = ['base', 'tracks', 'conversation', 'composer', 'portal', 'motion'].map(x => read(x + '.css')).join('\n\n')
  .replaceAll('%%WING%%',svg(read('wing.svg'))).replaceAll('%%ORBIT%%',svg(orbit()))
const plugin = [
  '// Tide for Hermes Desktop. Source and rebuild instructions in README.md.',
  "import { createElement as h, useLayoutEffect, useRef } from 'react'",
  "import { atom, Button, COMPOSER_AREAS, ListRow, SegmentedControl, SESSION_ROW_AREAS, THEMES_AREA, ToggleRow, useTheme, useValue } from '@hermes/plugin-sdk'",
  'const themeCSS = ' + JSON.stringify(css),
  ...['palettes', 'motion', 'lens', 'spectrum', 'plugin'].map(x => read(x+'.js'))
].join('\n\n')+'\n'
if (plugin.includes('%%')) throw Error('Unresolved design asset')
const target = resolve(home,'desktop')
mkdirSync(target,{recursive:true})
writeFileSync(resolve(target,'plugin.js'),plugin)
console.log('Built desktop/plugin.js (' + Buffer.byteLength(plugin) + ' bytes).')
