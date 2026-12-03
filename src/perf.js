// Device-aware quality settings so the 3D scenes stay smooth on phones.
const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches

/** phones and tablets: small screen or touch-first */
export const isMobile = mq('(max-width: 900px)') || mq('(hover: none) and (pointer: coarse)')

/** pixel ratio cap: phones already have dense screens, so render fewer pixels there */
export const DPR = isMobile ? [1, 1.25] : [1, 1.75]

/** reflection / shadow texture size */
export const TEX = isMobile ? 256 : 1024
