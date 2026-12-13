// Browser checks that decide whether the 3D stage may mount: WebGL 2 support and reduced motion.
export function hasWebGL2(doc: Document = document): boolean {
  try {
    const gl = doc.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    // Release the probe context so it does not count against the browser's WebGL context limit.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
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
