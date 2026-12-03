// Bridge to the preloader in index.html.

/** Tell the preloader the 3D hero has drawn, so it can finish at 100%. */
export function markSceneReady() {
  window.__cabziLoader?.ready('scene')
}

/** Run `cb` once the preloader has slid away (or right now if it already has). Returns a cleanup. */
export function onReveal(cb) {
  if (window.__cabziRevealed || !document.getElementById('loader')) {
    cb()
    return () => {}
  }
  const handler = () => cb()
  window.addEventListener('cabzi:reveal', handler, { once: true })
  return () => window.removeEventListener('cabzi:reveal', handler)
}
