// A zero-size contribution in Hermes' composer. It only measures the box and
// the pointer's position within it. The editor and its input events are untouched.
function createLens(physics, settings) {
  return function Lens() {
    const anchor = useRef(null)
    const { refraction, motion } = useValue(settings)
    useLayoutEffect(() => {
      const form = anchor.current?.closest('form')
      if (!form || !refraction || motion !== 'fluid') return
      const reduced = matchMedia('(prefers-reduced-motion: reduce)')
      let frame = 0, x, y
      const clear = () => {
        cancelAnimationFrame(frame)
        frame = 0
        form.style.removeProperty('--tide-lens-x')
        form.style.removeProperty('--tide-lens-y')
      }
      const percent = n => (Math.min(1, Math.max(0, n)) * 100).toFixed(1) + '%'
      function paint() {
        frame = 0
        if (!form.isConnected || !physics.motion()) return
        const box = form.getBoundingClientRect()
        if (!(box.width && box.height)) return
        form.style.setProperty('--tide-lens-x', percent((x - box.left) / box.width))
        form.style.setProperty('--tide-lens-y', percent((y - box.top) / box.height))
      }
      function follow(event) {
        if (!physics.motion() || event.pointerType === 'touch') return
        x = event.clientX
        y = event.clientY
        if (!frame) frame = requestAnimationFrame(paint)
      }
      const abort = new AbortController()
      const events = { passive: true, signal: abort.signal }
      form.addEventListener('pointermove', follow, events)
      form.addEventListener('pointerleave', clear, events)
      form.addEventListener('pointercancel', clear, events)
      reduced.addEventListener('change', clear, events)
      return () => { abort.abort(); clear() }
    }, [refraction, motion])
    return h('span', { ref: anchor, hidden: true, 'aria-hidden': true })
  }
}
