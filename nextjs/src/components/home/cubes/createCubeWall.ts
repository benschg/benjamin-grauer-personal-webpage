import {
  CUBE_VERTICES,
  buildCube,
  clamp01,
  createGeometry,
  createProgram,
  createRandom,
  releaseContext,
} from '../webgl/helpers';
import { createSprings } from '../webgl/springs';
import { WALL_FS, WALL_VS } from './shaders';

type Vector = [number, number, number];

export interface CubeWallOptions {
  /** Start complete instead of empty. */
  present: boolean;
  /** Size of a cube in CSS pixels. */
  cell: number;
  /** How far around the cursor cubes are pushed away. */
  reach: number;
  /** When a cube arrives, from 0 (first) to 1 (last), by its place from the bottom left. */
  order: (x: number, y: number) => number;
  /** Where cubes fly in from, relative to their place, and how far they are scattered. */
  from: Vector;
  spread: Vector;
  /** Fills the canvas or shows the whole source, like object-fit. */
  fit?: 'cover' | 'contain';
  /** What stays in view when the source is cropped, like object-position, from 0 to 1. */
  focus?: [x: number, y: number];
  /** Draws only the opaque parts of the source, in this colour. For letters. */
  ink?: Vector;
  /** Says which cubes are needed, by column and row from the bottom left. */
  needs?: (column: number, row: number) => boolean;
}

export interface CubeWall {
  resize: () => void;
  /** Builds the wall up, or takes it apart again. */
  setPresent: (present: boolean) => void;
  /** A paused wall is complete and does not react. */
  setPaused: (paused: boolean) => void;
  /** Disturbs the image for a moment, like a bad signal. Does not move the cubes. */
  glitch: () => void;
  /** The cursor in CSS pixels from the top left of the canvas, or null once it has left. */
  setCursor: (cursor: { x: number; y: number } | null) => void;
  destroy: () => void;
}

const PUSH = 5200;
const ARRIVE_SECONDS = 1.7;
const LEAVE_SECONDS = 0.8;
const GLITCH_SECONDS = 0.55;

/** Sets in quickly and fades away. */
const glitchCurve = (t: number) => clamp01(t / 0.15) * clamp01((1 - t) / 0.6);

/**
 * Draws `source` onto `canvas` as a wall of cubes that can come apart and find together again.
 * It only draws while something moves. Returns null where WebGL 2 is not available.
 */
export function createCubeWall(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement | HTMLCanvasElement,
  { present, cell: cellSize, reach, order, from, spread, fit, focus = [0.5, 0.5], ink, needs }: CubeWallOptions
): CubeWall | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    // So that `copyPage` can read it.
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const cubes = createProgram(gl, WALL_VS, WALL_FS);
  if (!cubes) return null;
  const { program, uniform } = cubes;

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const sourceRatio =
    source instanceof HTMLImageElement ? source.naturalWidth / source.naturalHeight : source.width / source.height;

  let geometry = createGeometry(gl);
  let wall: WebGLVertexArrayObject | null = null;
  let springBuffer: WebGLBuffer | null = null;
  let cells = new Float32Array();
  let springs = createSprings(0, { stiffness: 0, damping: 0, cooling: 0 });
  let count = 0;
  let width = 0;
  let height = 0;
  let cell = [cellSize, cellSize];

  let frame = 0;
  let last = 0;
  let time = 0;
  let target = present ? 1 : 0;
  let phase = target;
  /** Seconds since the current glitch started, or null. */
  let glitchAge: number | null = null;
  let cursor: { x: number; y: number } | null = null;
  let paused = false;

  const build = () => {
    geometry.destroy();
    geometry = createGeometry(gl);
    const columns = Math.max(1, Math.round(width / cellSize));
    const rows = Math.max(1, Math.round(height / cellSize));
    const random = createRandom(11);
    cell = [width / columns, height / rows];
    const data: number[] = [];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        if (needs && !needs(column, row)) continue;
        data.push((column + 0.5) * cell[0] - width / 2, (row + 0.5) * cell[1] - height / 2);
        data.push(order(column / columns, row / rows), random());
      }
    }
    cells = new Float32Array(data);
    count = cells.length / 4;
    springs = createSprings(count, { stiffness: 70, damping: 5, cooling: 2.2 });
    wall = geometry.vertexArray(() => {
      geometry.upload(buildCube());
      geometry.layout([[0, 3], [1, 3]]);
      geometry.upload(cells);
      geometry.layout([[2, 4]], 1);
      springBuffer = geometry.upload(springs.state, gl.DYNAMIC_DRAW);
      geometry.layout([[3, 4]], 1);
    });
  };

  const draw = () => {
    if (!count) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, springBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, springs.state);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniform2f(uniform('uSize'), width, height);
    gl.uniform2f(uniform('uCell'), cell[0], cell[1]);
    gl.uniform1f(uniform('uPhase'), phase);
    gl.uniform1f(uniform('uGlitch'), glitchAge === null ? 0 : glitchCurve(glitchAge / GLITCH_SECONDS));
    gl.uniform1f(uniform('uTime'), time);
    gl.uniform3f(uniform('uFrom'), ...from);
    gl.uniform3f(uniform('uSpread'), ...spread);
    // One pixel of overlap hides the seams of a picture. Letters have soft edges, which must not add up.
    gl.uniform1f(uniform('uOverlap'), ink ? 0 : 1);
    gl.uniform1f(uniform('uCutout'), ink ? 1 : 0);
    gl.uniform3f(uniform('uInk'), ...(ink ?? ([0, 0, 0] as Vector)));
    const ratio = sourceRatio / (width / height);
    const limit = fit === 'contain' ? Math.max : Math.min;
    gl.uniform2f(uniform('uCover'), limit(1, 1 / ratio), limit(1, ratio));
    gl.uniform2f(uniform('uFocus'), ...focus);
    gl.bindVertexArray(wall);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, CUBE_VERTICES, count);
  };

  const pushCubes = (dt: number) => {
    if (!cursor) return;
    const cx = cursor.x - width / 2;
    const cy = height / 2 - cursor.y;
    for (let i = 0; i < count; i++) {
      const dx = cells[i * 4] + springs.state[i * 4] - cx;
      const dy = cells[i * 4 + 1] + springs.state[i * 4 + 1] - cy;
      const distance = Math.hypot(dx, dy);
      if (distance >= reach) continue;
      const near = 1 - distance / reach;
      const seed = cells[i * 4 + 3];
      const force = (PUSH * near * (0.6 + seed) * dt) / Math.max(distance, 6);
      springs.push(i, dx * force, dy * force, PUSH * near * near * (0.4 + 1.6 * seed) * dt);
      springs.heat(i, near * 1.4);
    }
  };

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    const step = dt / (target > phase ? ARRIVE_SECONDS : LEAVE_SECONDS);
    phase = target > phase ? Math.min(target, phase + step) : Math.max(target, phase - step);
    if (glitchAge !== null && (glitchAge += dt) >= GLITCH_SECONDS) glitchAge = null;
    pushCubes(dt);
    const moving = springs.step(dt);
    draw();
    frame = moving || cursor || glitchAge !== null || phase !== target ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame || paused) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      build();
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  };
  resize();

  return {
    resize,
    setPresent(next) {
      target = next ? 1 : 0;
      if (!paused) wake();
    },
    setPaused(next) {
      if (next === paused) return;
      paused = next;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
        glitchAge = null;
        phase = 1;
        springs.reset();
        draw();
      } else {
        wake();
      }
    },
    glitch() {
      // Never restart a glitch midway, which would make the picture flicker.
      if (glitchAge !== null || paused) return;
      glitchAge = 0;
      wake();
    },
    setCursor(next) {
      cursor = next;
      if (next) wake();
    },
    destroy() {
      cancelAnimationFrame(frame);
      geometry.destroy();
      gl.deleteProgram(program);
      gl.deleteTexture(texture);
      releaseContext(gl);
    },
  };
}
