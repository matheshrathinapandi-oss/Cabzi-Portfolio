export function Logo({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" className="logo-mark">
      <rect width="512" height="512" rx="112" fill="#FFFFFF" />
      <path d="M310.9 178.2 A110 110 0 1 0 310.9 333.8" fill="none" stroke="#B45700" strokeWidth="52.6" strokeLinecap="round" />
      <circle cx="378.9" cy="256" r="31.6" fill="none" stroke="#15803D" strokeOpacity="0.35" strokeWidth="9.5" />
      <circle cx="378.9" cy="256" r="16.8" fill="#15803D" />
    </svg>
  )
}

export function Check({ color = '#15803D' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12l5 5L20 7" />
    </svg>
  )
}

export function Shield() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s7-4 7-11V5l-7-3-7 3v6c0 7 7 11 7 11z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}

export function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/** Smooth-scroll to an in-page anchor through Lenis when it is running */
export function scrollToHash(e, href) {
  if (!href?.startsWith('#')) return
  e.preventDefault()
  if (window.lenis) window.lenis.scrollTo(href === '#top' ? 0 : href, { offset: -72, duration: 1.4 })
  else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
}
