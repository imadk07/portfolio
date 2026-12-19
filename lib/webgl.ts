// Browser checks that decide whether the 3D stage may mount: WebGL 2 support and reduced motion.
export let softwareRendering = false;
export function hasWebGL2(doc: Document = document): boolean {
  try {
    const gl = doc.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    // Software rasterizers can spend seconds compiling the post chain.
    // Keep only a capability flag and reuse this probe, never a second context.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    softwareRendering =
      !!info &&
      /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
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
