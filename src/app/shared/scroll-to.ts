/** Smooth-scrolls to an in-page anchor (`#about`), instantly under reduced motion. */
export function scrollToSection(href: string): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector(href)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}
