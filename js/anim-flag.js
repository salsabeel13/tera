/* Runs in <head> before first paint: marks the page as animated unless the visitor prefers reduced motion. */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('anim');
