// The navigation markings around the wing on an empty chat.
export function orbit() {
  const ticks = []
  for (let i = 0; i < 96; i++) {
    const major = i % 12 === 0
    if (i % 24 === 0) continue
    ticks.push('<path transform="rotate(' + (3.75*i) + ')" d="M0 -126v' + (major ? 7 : 2.5) + '" opacity="' + (major ? .76 : .44) + '"/>')
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-218 -154 436 308" fill="none">' +
    '<g stroke="#719dce" stroke-width=".8" opacity=".66">' + ticks.join('') +
    '<circle r="112" opacity=".44"/><circle r="94" stroke-dasharray="10 18 1 4 1 5 48 35" opacity=".43"/>' +
    '<path d="M-214 0H-93M93 0H214M0 -147V-106M0 106V147" opacity=".43"/>' +
    '<path d="M-141 0l5 -5 5 5 -5 5z M131 0l5 -5 5 5 -5 5z M0 -140l5 5 -5 5 -5 -5z M0 130l5 5 -5 5 -5 -5z" fill="#83b9ed" opacity=".7"/>' +
    '<ellipse rx="172" ry="79" transform="rotate(-23)" opacity=".32"/>' +
    '<path d="M-99 -52A112 112 0 0 1-31 -108M42 104A112 112 0 0 0 87 70" stroke="#7bc7ff" stroke-width="1.8"/>' +
    '<circle cx="125" cy="-92" r="2" fill="#91e9fa"/><circle cx="-126" cy="92" r="2.3" fill="#ae98fc"/></g></svg>'
}
