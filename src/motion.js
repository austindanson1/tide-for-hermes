// Critically short press, damped release. No timers, idle animation loops or text warping.
function createPhysics(ctx, settings) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const animations = new Set()
  const running = new WeakMap()
  const stops = []
  const motion = () => !reduced.matches && settings().motion !== 'off'
  const strength = () => settings().motion === 'calm' ? 0.47 : 1

  function play(target, channel, frames, options) {
    if (!target?.isConnected || !target.animate || !motion()) return
    const slots = running.get(target) || {}
    slots[channel]?.cancel()
    const animation = target.animate(frames, options)
    animations.add(animation)
    slots[channel] = animation
    running.set(target, slots)
    function clear() {
      animations.delete(animation)
      if (slots[channel] === animation) delete slots[channel]
    }
    animation.oncancel = animation.onfinish = clear
  }

  // Sample the displacement of a damped oscillator, beginning at rest.
  const curve = Array.from({ length: 31 }, (_, i) => {
    if (i === 30) return 0
    const t = i / 30
    return Math.exp(-6.9*t) * (Math.cos(11.2*t) + (6.9/11.2)*Math.sin(11.2*t))
  })
  function bounce(target, amount) {
    const depth = strength() * amount
    play(target, 'bounce', curve.map(k => ({scale: (1 - depth*k).toFixed(5)})), {duration: 438})
  }
  function glide(target, travel) {
    const dy = travel * strength()
    play(target, 'slide', [
      { transform: 'translateY(' + dy + 'px) scaleY(.72)', opacity: 0, offset: 0 },
      { transform: 'translateY(' + dy*.45 + 'px) scaleY(1.17)', opacity: .68, offset: .24 },
      { transform: 'translateY(' + Math.sign(dy)*-2.3 + 'px) scaleY(.94)', opacity: 1, offset: .57 },
      { transform: 'translateY(0px) scaleY(1)', opacity: 0, offset: 1 }
    ], {duration: 378, easing: 'cubic-bezier(.22,.58,.3,1)'})
  }
  function ripple(target, event) {
    const rect = target.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = event.detail ? Math.max(0, Math.min(rect.width, event.clientX - rect.left)) : rect.width / 2
    const y = event.detail ? Math.max(0, Math.min(rect.height, event.clientY - rect.top)) : rect.height / 2
    const cx = x / rect.width * 100, cy = y / rect.height * 100
    const from = 'circle(0px at ' + cx + '% ' + cy + '%)'
    const to = 'circle(' + Math.ceil(Math.hypot(rect.height, Math.max(x, rect.width-x))) + 'px at ' + cx + '% ' + cy + '%)'
    play(target, 'ripple', [
      { clipPath: from, opacity: .72 * strength() }, { clipPath: to, opacity: 0 }
    ], { pseudoElement: '::after', duration: 550, easing: 'cubic-bezier(.16,.74,.28,1)' })
  }
  function activate(e) {
    if (!motion() || e.button !== 0 || !(e.target instanceof Element)) return
    const el = e.target
    if (el.closest(':disabled,[aria-disabled=true],[data-reorder-handle],[contenteditable=true]')) return
    const row = el.closest('.row-hover,.portal-session-row')
    if (row && !el.closest('[data-row-actions]')) {
      const track = row.querySelector('[data-tide-track]')
      if (track) { bounce(track, .042); ripple(track, e) }
      return
    }
    const control = el.closest('button,[role=tab]')
    if (!control || !control.matches('button[data-size],button[data-sidebar],[role=tab],button.portal-nav-row,button.portal-project-row')) return
    if (control.closest('[data-role=user],[data-role=assistant],.aui-md,[data-popped-out]')) return
    const width = control.offsetWidth
    if (!width || width > 420) return
    bounce(control, Math.min(.135, 4.8 / width))
    if (control.hasAttribute('data-sidebar') || control.matches('.portal-nav-row,.portal-project-row')) ripple(control, e)
  }
  function cancel() {
    for (const animation of animations) animation.cancel()
    animations.clear()
  }
  stops.push(ctx.addEventListener(document, 'click', activate, { capture: true, passive: true }))
  stops.push(ctx.addEventListener(reduced, 'change', cancel))
  return { motion, glide, cancel, dispose() { stops.forEach(fn => fn()); cancel() } }
}
