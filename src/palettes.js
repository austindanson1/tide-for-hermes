// Fixed light and dark studies. Hermes can paint either under any system appearance.
const ink = {
  background: '#101419', foreground: '#f1f4fa', card: '#19212a',
  muted: '#202933', mutedForeground: '#a6b2c1', popover: '#202833',
  primary: '#8ceafa', primaryForeground: '#081820', secondary: '#293947',
  accent: '#20394a', border: '#33404d', input: '#3a4b58', ring: '#76dcee',
  destructive: '#ff7b83', destructiveForeground: '#21060c', sidebarBackground: '#171c23',
  sidebarBorder: '#2c3542', userBubble: '#20323f', userBubbleBorder: '#3e5866'
}
const pearl = {
  background: '#f7f9fc', foreground: '#192336', card: '#ffffff',
  muted: '#e8eef6', mutedForeground: '#54657b', popover: '#fcfdff',
  primary: '#155eb9', primaryForeground: '#ffffff', secondary: '#dfebfc',
  accent: '#d9eafa', border: '#cbd6e5', input: '#b7cae0', ring: '#2266bf',
  destructive: '#af2c3c', destructiveForeground: '#ffffff', sidebarBackground: '#e9eff5',
  sidebarBorder: '#d1dce9', userBubble: '#dfedfd', userBubbleBorder: '#c7d9ef'
}
function palette(seed) {
  return { ...seed, cardForeground: seed.foreground, popoverForeground: seed.foreground,
    secondaryForeground: seed.foreground, accentForeground: seed.foreground,
    midground: seed.primary, midgroundForeground: seed.primaryForeground, composerRing: seed.ring }
}
function tideTheme(css) {
  return {
    name: 'tide', label: 'Tide', description: 'Liquid glass with a spectrum of conversations. Deep ink at night, opal by day.',
    colors: palette(pearl), darkColors: palette(ink),
    typography: {
      fontSans: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
      fontMono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
      letterSpacing: '-0.008em'
    },
    customCSS: css
  }
}
