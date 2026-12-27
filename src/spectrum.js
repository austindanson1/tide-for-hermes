// Keep position in the rendered list as the only source of hue. No session records or ids.
const stops = [
  [255,111,140], [255,136,96], [255,181,78], [247,218,82], [186,222,84],
  [105,222,136], [56,230,184], [63,222,224], [76,195,253], [104,156,255],
  [144,141,255], [184,133,255], [220,128,246], [253,127,199]
]
function spectrumColor(index, total) {
  const t = total < 2 ? 0.52 : Math.max(0, Math.min(1, index / (total - 1)))
  const p = t * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(p))
  const rgb = stops[i].map((a, channel) => Math.round(a + (stops[i + 1][channel] - a) * (p - i)))
  return 'rgb(' + rgb.join(' ') + ')'
}

// Idle when nothing is moving. Each list owns one observer while it has decorations.
// This includes a move of an existing subtree: React may keep refs on reorder.
function createTracks(physics) {
  const lists = new Map()
  function sync(group) {
    group.frame = 0
    const items = [...group.root.querySelectorAll('[data-tide-track]')].filter(
      node => node.isConnected && node.checkVisibility?.() !== false
    )
    const total = items.length
    // Portal's outer agent can be current even when all its chats are idle.
    const active = items.find(node => node.closest('.row-hover,.portal-session-row')?.matches(
      '[aria-current="page"],[aria-current="true"],[aria-selected="true"],[class*="--ui-row-active-background"]'
    ))
    const prev = group.active
    group.active = active
    let travel = 0
    if (active && prev && active !== prev && prev.isConnected && items.includes(prev) && physics.motion()) {
      const offset = prev.getBoundingClientRect().top - active.getBoundingClientRect().top
      if (Math.abs(offset) < group.root.clientHeight) travel = offset
    }
    for (const [i, node] of items.entries()) {
      const tint = spectrumColor(i, total)
      if (node.dataset.tideTrack !== tint) {
        node.dataset.tideTrack = tint
        node.style.setProperty('--tide-tint', tint)
      }
      node.toggleAttribute('data-tide-selected', node === active)
    }
    const foreground = [...lists.values()].find(list => list.active?.isConnected)
    if (foreground) document.documentElement.style.setProperty('--tide-selection', foreground.active.dataset.tideTrack)
    else document.documentElement.style.removeProperty('--tide-selection')
    // Leave the real hit target and its text at rest. Only the reflected light travels.
    if (travel) {
      const glint = active.firstElementChild
      if (glint) physics.glide(glint, travel)
    }
  }
  const schedule = group => {
    if (!group.frame) group.frame = requestAnimationFrame(() => sync(group))
  }
  function release(group) {
    group.observer.disconnect()
    cancelAnimationFrame(group.frame)
    group.frame = 0
    lists.delete(group.root)
    if (!lists.size) document.documentElement.style.removeProperty('--tide-selection')
  }
  function connect(node) {
    const root = node.closest('[data-sessions-mode],.portal-sidebar') || node.closest('aside,nav,[role="list"]') || node.parentElement
    if (!root) return
    let group = lists.get(root)
    if (!group) {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'attributes') {
            const el = record.target
            if (record.attributeName !== 'class' || el.matches('.row-hover,.portal-session-row') || el.hasAttribute('aria-expanded')) {
              schedule(group)
              return
            }
          } else if ([...record.addedNodes, ...record.removedNodes].some(n =>
            n.nodeType === 1 && (n.hasAttribute('data-tide-track') || n.querySelector('[data-tide-track]'))
          )) {
            schedule(group)
            return
          }
        }
      })
      group = { root, observer, frame: 0, count: 0 }
      lists.set(root, group)
      observer.observe(root, { childList: true, subtree: true, attributes: true,
        attributeFilter: ['aria-selected', 'aria-expanded', 'aria-current', 'class', 'hidden'] })
    }
    group.count++
    schedule(group)
    return () => {
      if (--group.count === 0) release(group)
      else schedule(group)
    }
  }
  function Track() {
    const ref = useRef(null)
    useLayoutEffect(() => ref.current ? connect(ref.current) : undefined, [])
    return h('span', { ref, 'data-tide-track': '', 'aria-hidden': true }, h('span', { 'data-tide-glint': '' }))
  }
  return { Track, dispose: () => lists.forEach(release) }
}
