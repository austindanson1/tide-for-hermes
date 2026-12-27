// Registration is passive. Installing or reloading this plugin never forces a theme on a profile.
const defaults = { strength: 'studio', motion: 'fluid', refraction: true, width: 'reading' }
function preferences(value) {
  const choice = (key, options) => options.includes(value?.[key]) ? value[key] : defaults[key]
  return {
    strength: choice('strength', ['low', 'studio', 'vivid']),
    motion: choice('motion', ['fluid', 'calm', 'off']),
    refraction: choice('refraction', [true, false]),
    width: choice('width', ['reading', 'wide', 'app'])
  }
}
function selection(label, value, choices, onChange) {
  const options = choices.map(([id, text]) => ({ id, label: text }))
  return h(ListRow, {
    title: label,
    action: h(SegmentedControl, { options, value, onChange })
  })
}
function makeSettings(store, update) {
  return function TideSettings() {
    const prefs = useValue(store)
    const { mode, themeName, setMode, setTheme } = useTheme()
    const on = themeName === 'tide'
    return h('div', { style: { display: 'grid', gap: '0.4rem' } },
      h('div', { style: { padding: '1rem 0 .65rem', maxWidth: '42rem', color: 'var(--ui-text-secondary)' } },
        h('div', { 'aria-hidden': true, style: { margin: '0 0 1.125rem', height: '.25rem', borderRadius: '2rem',
          background: 'linear-gradient(90deg,' + stops.map(c => 'rgb(' + c.join(' ') + ')').join(',') + ')' } }),
        on ? 'Color follows each chat’s place in the sidebar. Shift-click a conversation to pin it.' :
          'Choose Tide to use these controls. You can switch back under Appearance.'),
      !on && h(ListRow, { title: 'Tide', action: h(Button, { onClick: () => setTheme('tide') }, 'Use Tide') }),
      on && selection('Appearance', mode, [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']], setMode),
      selection('Track color', prefs.strength, [['low', 'Soft'], ['studio', 'Studio'], ['vivid', 'Vivid']], strength => update({ strength })),
      selection('Motion', prefs.motion, [['off', 'Off'], ['calm', 'Calm'], ['fluid', 'Fluid']], motion => update({ motion })),
      selection('Reading width', prefs.width, [['reading', 'Focused'], ['wide', 'Wide'], ['app', 'Hermes']], width => update({ width })),
      h(ToggleRow, { label: 'Refraction', description: 'Catch the light along the edge of the message box.', checked: prefs.refraction, onChange: refraction => update({ refraction }) }),
      h('p', { style: { fontSize: '.8rem', color: 'var(--ui-text-tertiary)', paddingTop: '.75rem' } },
        'Tide respects Reduce Motion. Your desktop stays covered in both appearances.')
    )
  }
}

export default {
  id: 'hermes-tide', name: 'Tide',
  description: 'A light and dark desktop skin with liquid controls and position-based track colors.',
  register(ctx) {
    const prefs = atom(preferences(ctx.storage.get('appearance', defaults)))
    const root = document.documentElement
    let runtime
    function reflect() {
      const { strength, motion, refraction, width } = prefs.get()
      root.dataset.tideStrength = strength
      root.dataset.tideMotion = motion
      root.dataset.tideWidth = width
      root.toggleAttribute('data-tide-refraction', refraction)
      if (motion === 'off') runtime?.physics.cancel()
    }
    function deactivate() {
      if (!runtime) return
      const previous = runtime
      runtime = undefined
      previous.detach()
      previous.tracks.dispose()
      previous.physics.dispose()
      for (const attr of ['strength', 'motion', 'width', 'refraction']) root.removeAttribute('data-tide-' + attr)
      root.style.removeProperty('--tide-selection')
    }
    function synchronize() {
      if (root.dataset.hermesTheme !== 'tide' && !root.dataset.hermesTheme?.startsWith('tide-accent-')) {
        deactivate()
        return
      }
      if (runtime) return
      const physics = createPhysics(ctx, prefs.get)
      const tracks = createTracks(physics)
      const Lens = createLens(physics, prefs)
      const detachLens = ctx.register({
        area: COMPOSER_AREAS.leading, id: 'lens',
        render: () => h(Lens)
      })
      const detachTracks = ctx.register({
        area: SESSION_ROW_AREAS.leading, id: 'spectrum', order: -20,
        data: { render: () => h(tracks.Track) }
      })
      runtime = { physics, tracks, detach() { detachLens(); detachTracks() } }
      reflect()
    }
    ctx.register({ area: THEMES_AREA, id: 'tide', data: tideTheme(themeCSS) })
    ctx.registerSettingsPage?.({ id: 'appearance', title: 'Tide', icon: 'color-mode',
      render: makeSettings(prefs, patch => {
        const state = preferences({ ...prefs.get(), ...patch })
        prefs.set(state)
        ctx.storage.set('appearance', state)
        if (runtime) reflect()
      })
    })
    const observer = new MutationObserver(synchronize)
    observer.observe(root, { attributes: true, attributeFilter: ['data-hermes-theme'] })
    ctx.onDispose(() => { observer.disconnect(); deactivate() })
    synchronize()
  }
}
