import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { spawnSync } from 'node:child_process'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const bundle = () => read('desktop/plugin.js')
// The sources share one ESM scope in the built plugin. Execute the local, unbundled
// functions with small test doubles for the SDK, without booting an Electron host.
function load(bindings = {}) {
  const src = ['spectrum', 'palettes', 'motion', 'lens', 'plugin'].map(n => read('src/' + n + '.js')).join('\n')
  return runInNewContext(src.replace('export default {', 'const plugin = {') +
    '\n;({ plugin, preferences, spectrumColor, createTracks, tideTheme, createPhysics })', bindings)
}

test('the built plugin is valid ESM, self-contained, and passive on install', () => {
  const js = bundle()
  const check = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: js, encoding: 'utf8' })
  assert.equal(check.status, 0, check.stderr)
  assert.deepEqual([...js.matchAll(/^import .+ from '(.+)'$/gm)].map(m => m[1]), ['react', '@hermes/plugin-sdk'])
  assert.doesNotMatch(js, /%%[A-Z]+%%|https?:\/\/|requestTheme\(|\bfetch\(|\blocalStorage\b|\bhermesDesktop\b/)
  assert.match(js,/prefers-reduced-motion/)
  assert.match(js,/data:image\/svg\+xml;base64,/)
})

test('the same ordered spectrum spans one, two and many chats', () => {
  const {spectrumColor: color} = load()
  assert.equal(color(0,1), 'rgb(61 224 214)')
  for (const n of [2,3,4,9,10,14,64,255]) {
    const rows = Array.from({length:n},(_,i) => color(i,n))
    assert.equal(rows[0], 'rgb(255 111 140)')
    assert.equal(rows.at(-1), 'rgb(253 127 199)')
    assert.equal(new Set(rows).size, n)
    assert.equal(color(n+7,n), rows.at(-1))
    assert.equal(color(-2,n), rows[0])
    assert(rows.every(rgb => rgb.match(/\d+/g).every(k=> Number(k) <= 255)))
  }
  assert.notEqual(color(3,9),color(3,10))
  assert.equal(color(5,11),color(3,7))
})

test('bad or stale settings degrade to the default controls', () => {
  const {preferences: p} = load()
  assert.deepEqual({...p(null)}, {motion:'fluid',strength:'studio',width:'reading',refraction:true})
  assert.deepEqual({...p({motion:'off',width:'wide',strength:'fluorescent',refraction:false})},
    {motion:'off',width:'wide',strength:'studio',refraction:false})
})

test('both modes have contrasting text on flat base and action colors', () => {
  const luminance = hex => {
    const rgb = hex.slice(1).match(/../g).map(s => parseInt(s,16)/255)
      .map(n => n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4)
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
  }
  const theme=load().tideTheme('test-css')
  for (const palette of [theme.colors,theme.darkColors]) {
    for (const [bg,fg] of [['background','foreground'],['muted','mutedForeground'],['primary','primaryForeground'],['card','cardForeground'],['userBubble','foreground']]) {
      const a=luminance(palette[bg]), b=luminance(palette[fg])
      assert((Math.max(a,b)+.05)/(Math.min(a,b)+.05) >= 4.5, bg+' / '+fg)
    }
  }
})

test('insertions, visibility, active row movement and cleanup use no chat metadata', () => {
  let items=[],watch,frame,ref,rootColor,disconnected=false
  const cleanups=[]
  const group={clientHeight:600,querySelectorAll:()=>items}
  const env={
    document:{documentElement:{style:{
      setProperty:(key,val)=>{rootColor=val},removeProperty:()=>{rootColor=undefined}
    }}},
    useRef:()=>({current:ref}),useLayoutEffect:effect=>cleanups.push(effect()),
    h:()=>null,
    requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame:()=>{frame=null},
    MutationObserver:class {constructor(fn){watch=fn} observe(){} disconnect(){disconnected=true}}
  }
  const {createTracks,spectrumColor}=load(env)
  const slides=[]
  const tracks=createTracks({motion:()=>true,glide:(_,dy)=>slides.push(dy)})
  function add(index,active=false) {
    const row = {active, visible:true, isConnected:true, dataset:{}, firstElementChild:{},
      style:{setProperty(){}}, toggleAttribute:(_,flag)=>{row.selected=flag},
      closest:s=>s.includes('sessions-mode')?group:{matches:()=>row.active},
      getBoundingClientRect:()=>({top:items.indexOf(row)*32}),
      checkVisibility:()=>row.visible }
    items.splice(index,0,row)
    ref=row
    tracks.Track()
    return row
  }
  const first=add(0,true),last=add(1)
  frame()
  assert.equal(rootColor,spectrumColor(0,2))
  const mid=add(1)
  frame()
  assert.equal(mid.dataset.tideTrack,spectrumColor(1,3))
  first.active=false;last.active=true
  const notify=()=>{watch([{type:'attributes',attributeName:'aria-current',target:{}}]);frame()}
  notify()
  assert.equal(last.selected,true)
  assert.deepEqual(slides,[-64])
  mid.visible=false;last.active=false
  notify()
  assert.equal(rootColor,undefined)
  items.reverse();notify()
  assert.equal(first.dataset.tideTrack,spectrumColor(1,2))
  cleanups.forEach(fn=>fn())
  assert(disconnected)
  assert.equal(frame,null)
  tracks.dispose()
})

test('reduced motion and motion off suppress the spring, active animation and work on dispose', () => {
  let mode='fluid'
  const reduced={matches:false},seen=[],listeners=[]
  const ctx={addEventListener(target,kind,fn){listeners.push(fn);return ()=>listeners.splice(listeners.indexOf(fn),1)}}
  const {createPhysics}=load({document:{},matchMedia:()=>reduced})
  const fx=createPhysics(ctx,()=>({motion:mode}))
  let canceled=false
  const marker={isConnected:true,animate(frames){seen.push(frames);return {cancel(){canceled=true}}}}
  reduced.matches=true;fx.glide(marker,60)
  reduced.matches=false;mode='off';fx.glide(marker,60)
  assert.equal(seen.length,0)
  mode='calm';fx.glide(marker,60)
  assert.equal(seen.length,1)
  assert.equal(seen[0].at(-1).opacity,0)
  fx.dispose()
  assert(canceled)
  assert.equal(listeners.length,0)
})
