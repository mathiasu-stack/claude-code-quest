// motion.js: one answer to "should the 3D view move less?".
// The player's own switch (App.reducedMotion, if the shell has one) wins;
// otherwise the setting of their computer or phone decides.
export function reducedMotion() {
  try {
    const own = window.App?.reducedMotion?.();
    if (typeof own === 'boolean') return own;
  } catch {}
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
