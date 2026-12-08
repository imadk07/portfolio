export function hasWebGL2(doc: Document = document): boolean {
  try {
    return doc.createElement('canvas').getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

export function prefersReducedMotion(win: Window = window): boolean {
  return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function shouldMountStage(env: { webgl2: boolean; reducedMotion: boolean }): boolean {
  return env.webgl2 && !env.reducedMotion;
}
