import { createGeometry, createProgram, type Program } from './helpers';
import { BLUR_FS, BRIGHT_FS, COMPOSE_FS, RAYS_FS, SCREEN_VS } from './screenShaders';

interface Target {
  framebuffer: WebGLFramebuffer;
  texture: WebGLTexture;
  width: number;
  height: number;
}

export interface Postprocess {
  resize: (width: number, height: number) => void;
  /** Everything drawn after this ends up in the visible picture. */
  beginScene: () => void;
  /** Everything drawn after this is only the source of the god rays. */
  beginLight: () => void;
  /** Adds god rays and glow, and puts the result on the canvas. */
  compose: (options: {
    /** Where the light comes from, from 0 to 1 across the canvas. */
    center: [number, number];
    /** Radius of the opening that stays clear, as a fraction of the height of the canvas. */
    radius: number;
    time: number;
    rays: number;
  }) => void;
  destroy: () => void;
}

const LIGHT_SCALE = 1 / 3;
const GLOW_SCALE = 1 / 4;
const WIDE_GLOW_SCALE = 1 / 16;

export function createPostprocess(gl: WebGL2RenderingContext): Postprocess | null {
  const rays = createProgram(gl, SCREEN_VS, RAYS_FS);
  const bright = createProgram(gl, SCREEN_VS, BRIGHT_FS);
  const blur = createProgram(gl, SCREEN_VS, BLUR_FS);
  const composite = createProgram(gl, SCREEN_VS, COMPOSE_FS);
  if (!rays || !bright || !blur || !composite) return null;

  const geometry = createGeometry(gl);
  const screen = geometry.vertexArray(() => {
    geometry.upload(new Float32Array([-1, -1, 3, -1, -1, 3]));
    geometry.layout([[0, 2]]);
  });
  // Soft gradients show bands with 8 bits. Half floats avoid them where they can be drawn to.
  const smooth = Boolean(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'));
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);

  let free: (() => void)[] = [];
  let size = { width: 0, height: 0 };
  let multisampled: WebGLFramebuffer;
  let scene: Target;
  let light: Target;
  let raysA: Target;
  let raysB: Target;
  let glow: [Target, Target];
  let wideGlow: [Target, Target];

  const createTarget = (scale: number, { soft = true, depth = false } = {}): Target => {
    const width = Math.max(1, Math.round(size.width * scale));
    const height = Math.max(1, Math.round(size.height * scale));
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, soft && smooth ? gl.RGBA16F : gl.RGBA8, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (depth) attachBuffer(gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT16, width, height, 0);
    free.push(() => {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
    });
    return { framebuffer, texture, width, height };
  };

  const attachBuffer = (attachment: number, format: number, width: number, height: number, count: number) => {
    const buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, count, format, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
    free.push(() => gl.deleteRenderbuffer(buffer));
  };

  const release = () => {
    free.forEach((dispose) => dispose());
    free = [];
  };

  const begin = (framebuffer: WebGLFramebuffer | null, width: number, height: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, width, height);
  };

  /** Runs `program` over the whole of `target`, reading from `source`. */
  const pass = ({ program, uniform }: Program, source: Target, target: Target, set: (u: typeof uniform) => void) => {
    begin(target.framebuffer, target.width, target.height);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform1i(uniform('uSource'), 0);
    set(uniform);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const soften = ([a, b]: [Target, Target], spread: number) => {
    pass(blur, a, b, (u) => gl.uniform2f(u('uStep'), spread / a.width, 0));
    pass(blur, b, a, (u) => gl.uniform2f(u('uStep'), 0, spread / a.height));
  };

  return {
    resize(width, height) {
      if (width === size.width && height === size.height) return;
      release();
      size = { width, height };
      multisampled = gl.createFramebuffer();
      const framebuffer = multisampled;
      free.push(() => gl.deleteFramebuffer(framebuffer));
      gl.bindFramebuffer(gl.FRAMEBUFFER, multisampled);
      attachBuffer(gl.COLOR_ATTACHMENT0, gl.RGBA8, width, height, samples);
      attachBuffer(gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24, width, height, samples);
      scene = createTarget(1, { soft: false });
      light = createTarget(LIGHT_SCALE, { depth: true });
      raysA = createTarget(LIGHT_SCALE);
      raysB = createTarget(LIGHT_SCALE);
      glow = [createTarget(GLOW_SCALE), createTarget(GLOW_SCALE)];
      wideGlow = [createTarget(WIDE_GLOW_SCALE), createTarget(WIDE_GLOW_SCALE)];
    },
    beginScene() {
      begin(multisampled, size.width, size.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    beginLight() {
      begin(light.framebuffer, light.width, light.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    compose({ center, radius, time, rays: rayStrength }) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multisampled);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scene.framebuffer);
      gl.blitFramebuffer(
        0, 0, size.width, size.height,
        0, 0, size.width, size.height,
        gl.COLOR_BUFFER_BIT, gl.NEAREST
      );

      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(screen);

      const smear = (length: number, decay: number) => (u: Program['uniform']) => {
        gl.uniform2f(u('uCenter'), center[0], center[1]);
        gl.uniform1f(u('uLength'), length);
        gl.uniform1f(u('uDecay'), decay);
      };
      pass(rays, light, raysA, smear(0.74, 0.965));
      pass(rays, raysA, raysB, smear(0.06, 1));

      const extract = (from: Target, threshold: number) => (u: Program['uniform']) => {
        gl.uniform2f(u('uTexel'), 1 / from.width, 1 / from.height);
        gl.uniform1f(u('uThreshold'), threshold);
      };
      pass(bright, scene, glow[0], extract(scene, 0.62));
      soften(glow, 1);
      pass(bright, glow[0], wideGlow[0], extract(glow[0], -1));
      soften(wideGlow, 1);
      soften(wideGlow, 1.6);

      begin(null, size.width, size.height);
      gl.useProgram(composite.program);
      [scene, raysB, glow[0], wideGlow[0]].forEach((target, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, target.texture);
      });
      ['uScene', 'uRays', 'uGlow', 'uWideGlow'].forEach((name, unit) =>
        gl.uniform1i(composite.uniform(name), unit)
      );
      gl.uniform2f(composite.uniform('uCenter'), center[0], center[1]);
      gl.uniform1f(composite.uniform('uRadius'), radius);
      gl.uniform1f(composite.uniform('uAspect'), size.width / size.height);
      gl.uniform1f(composite.uniform('uTime'), time);
      gl.uniform1f(composite.uniform('uRayStrength'), rayStrength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
      gl.enable(gl.BLEND);
    },
    destroy() {
      release();
      geometry.destroy();
      for (const { program } of [rays, bright, blur, composite]) gl.deleteProgram(program);
    },
  };
}
