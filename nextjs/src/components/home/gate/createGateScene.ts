import {
  CUBE_VERTICES,
  buildCube,
  clamp01,
  createGeometry,
  createProgram,
  createRandom,
  releaseContext,
  type Program,
} from '../webgl/helpers';
import { createSprings } from '../webgl/springs';
import { createPostprocess } from '../webgl/createPostprocess';
import { HOP_LEAD, nextHop } from './reel';
import { BLOCK_FS, BLOCK_VS, PORTAL_FS, PORTAL_VS, STAR_FS, STAR_VS } from './shaders';

export interface GateScene {
  resize: () => void;
  /** Stop or resume all movement. A paused scene still shows its last frame. */
  setRunning: (running: boolean) => void;
  /** Skips what is left of the arrival, so that a paused gate is never half built. */
  finishArrival: () => void;
  destroy: () => void;
}

interface GateSceneOptions {
  /** Skip the arrival and show the finished, motionless gate. */
  still: boolean;
}

const STAR_COUNT = 1300;
const SEGMENT_COUNT = 40;
const BEACON_EVERY = 5;
const CAMERA_DISTANCE = 4.6;
/** Floats per cube, see `buildBlocks`. */
const BLOCK_STRIDE = 10;

// The arrival, in seconds.
const ASSEMBLE_START = 0.5;
const ASSEMBLE_END = 2.9;
const OPEN_START = 2.3;
const OPEN_END = 3.4;
const ARRIVED = 6;

// The cursor. Lengths are in units of the radius of the gate.
const REACH = 0.42;
const PUSH = 26;
const DRAG = 5;
const WAVE_SPEED = 2.8;
const WAVE_WIDTH = 0.22;
const WAVE_LIFE = 1.3;

const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

function buildStars() {
  const random = createRandom(7);
  const data: number[] = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 0.8 + Math.sqrt(random()) * 17;
    const star = [
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      random() * 40,
      0.45 + 0.9 * Math.pow(random(), 2.5),
    ];
    data.push(...star, 0, ...star, 1);
  }
  return new Float32Array(data);
}

/**
 * Every cube: angle, radius, z, angular speed | size x, y, z, seed | tumble, beacon index.
 * `density` scales how many there are.
 */
function buildBlocks(density: number) {
  const random = createRandom(42);
  const between = (a: number, b: number) => a + (b - a) * random();
  const angle = () => random() * Math.PI * 2;
  const data: number[] = [];

  // The gate itself: a tidy ring of segments, some of them with a beacon.
  for (let i = 0; i < SEGMENT_COUNT; i++) {
    const beacon = i % BEACON_EVERY === 0 ? i / BEACON_EVERY : -1;
    const width = ((2 * Math.PI * 1.09) / SEGMENT_COUNT) * 0.86;
    const size = beacon >= 0 ? [0.17, width, 0.24] : [0.13, width, 0.16];
    data.push((i / SEGMENT_COUNT) * Math.PI * 2 + Math.PI / 2, 1.1, 0, 0.03, ...size, random(), 0, beacon);
  }
  // A thick swarm around it, denser towards the frame, slowly turning the other way.
  for (let i = 0; i < 2300 * density; i++) {
    const out = Math.pow(random(), 1.8);
    const around = angle();
    const depth = Math.sin(around) * (0.12 + 0.34 * Math.sqrt(random()));
    const size = between(0.022, 0.085) * (1 - out * 0.45) * (random() > 0.93 ? 1.6 : 1);
    data.push(angle(), 1.22 + out * 0.5, depth, -0.03 - 0.03 * random());
    data.push(size * between(0.7, 1.4), size * between(0.7, 1.7), size * between(0.7, 1.4));
    data.push(random(), random() > 0.6 ? 1 : 0, -1);
  }
  // Loose debris drifting far out.
  for (let i = 0; i < 1500 * density; i++) {
    const out = Math.pow(random(), 1.7);
    const size = between(0.007, 0.036);
    data.push(angle(), 1.5 + out * 1.6, between(-0.6, 0.6), -0.015 - random() * 0.04);
    data.push(size * between(0.6, 1.6), size * between(0.6, 1.6), size, random(), 1, -1);
  }
  // A few in front of the opening, which cut into the light.
  for (let i = 0; i < 46; i++) {
    const size = between(0.012, 0.05);
    data.push(angle(), between(0.45, 1.05), between(0.35, 1.1), between(0.04, 0.12));
    data.push(size, size * between(0.7, 1.4), size, random(), 1, -1);
  }
  return new Float32Array(data);
}

/** Column-major rotation about y, then x. */
function tiltMatrix(x: number, y: number) {
  const [cx, sx, cy, sy] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y)];
  return new Float32Array([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
}

/** Applies the inverse of a rotation. */
function unrotate(m: Float32Array, x: number, y: number, z: number) {
  return [
    m[0] * x + m[1] * y + m[2] * z,
    m[3] * x + m[4] * y + m[5] * z,
    m[6] * x + m[7] * y + m[8] * z,
  ];
}

/**
 * Draws the arrival at the gate onto `canvas`: stars out of warp, cubes locking into
 * a ring, and `video` appearing through it. The cubes give way to the cursor, and a
 * click sends a shockwave through them. Returns null where WebGL 2 is not available.
 */
export function createGateScene(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  { still }: GateSceneOptions
): GateScene | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    // So that `copyPage` can read it.
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const stars = createProgram(gl, STAR_VS, STAR_FS);
  const portal = createProgram(gl, PORTAL_VS, PORTAL_FS);
  const blocks = createProgram(gl, BLOCK_VS, BLOCK_FS);
  const post = createPostprocess(gl);
  if (!stars || !portal || !blocks || !post) return null;

  // Phones get half of the cubes.
  const blockData = buildBlocks(window.matchMedia('(pointer: coarse)').matches ? 0.5 : 1);
  const blockCount = blockData.length / BLOCK_STRIDE;
  const springs = createSprings(blockCount, { stiffness: 20, damping: 2.6, cooling: 1.5 });

  const geometry = createGeometry(gl);
  const starData = buildStars();
  const starLines = geometry.vertexArray(() => {
    geometry.upload(starData);
    geometry.layout([[0, 4], [1, 1]]);
  });
  // The same buffer, reading only the first end of every line.
  const starPoints = geometry.vertexArray(() => {
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 40, 0);
    gl.vertexAttrib1f(1, 0);
  });
  const portalQuad = geometry.vertexArray(() => {
    geometry.upload(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    geometry.layout([[0, 2]]);
  });
  let springBuffer: WebGLBuffer | null = null;
  const blockCubes = geometry.vertexArray(() => {
    geometry.upload(buildCube());
    geometry.layout([[0, 3], [1, 3]]);
    geometry.upload(blockData);
    geometry.layout([[2, 4], [3, 4], [4, 2]], 1);
    springBuffer = geometry.upload(springs.state, gl.DYNAMIC_DRAW);
    geometry.layout([[5, 4]], 1);
  });

  const reel = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, reel);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let frame = 0;
  let running = false;
  let last = 0;
  let time = still ? ARRIVED : 0;
  let travel = 0;
  let surge = 0;
  let hopping = false;
  let hasReel = 0;
  let shownTime = -1;
  let dpr = 1;
  let quality = 1;
  let slowFrames = 0;
  let tilt = tiltMatrix(0, 0);
  const focal = [1, 1];
  const shift = [0, 0];
  const look = { x: 0, y: 0, targetX: 0, targetY: 0 };
  /** The cursor on the canvas, from -1 to 1, or null while it is elsewhere. */
  let cursor: { x: number; y: number } | null = null;
  let previousHit: number[] | null = null;
  let waves: { x: number; y: number; age: number }[] = [];

  /** Copies the current video frame to the texture and hops over the private parts. */
  const updateReel = () => {
    if (video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    const now = video.currentTime;
    const hop = nextHop(now);
    if (hop !== null) {
      video.currentTime = hop;
      return;
    }
    hopping = nextHop(now, HOP_LEAD) !== null;
    if (now === shownTime) return;
    shownTime = now;
    gl.bindTexture(gl.TEXTURE_2D, reel);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (hasReel === 0) hasReel = 0.001;
  };

  /** The line of sight through a point on the canvas, in the space of the gate. */
  const castRay = (x: number, y: number) => {
    const origin = unrotate(tilt, 0, 0, CAMERA_DISTANCE);
    const [dx, dy, dz] = unrotate(tilt, (x - shift[0]) / focal[0], (y - shift[1]) / focal[1], -1);
    const length = Math.hypot(dx, dy, dz);
    const direction = [dx / length, dy / length, dz / length];
    const distance = -origin[2] / direction[2];
    const hit = [origin[0] + direction[0] * distance, origin[1] + direction[1] * distance];
    return { origin, direction, hit };
  };

  const updateCubes = (dt: number) => {
    const ray = cursor && castRay(cursor.x, cursor.y);
    // How fast the cursor sweeps through the cubes, to take some of them along.
    let sweepX = 0;
    let sweepY = 0;
    if (ray && previousHit && dt > 0) {
      const limit = (v: number) => Math.max(-6, Math.min(6, v));
      sweepX = limit((ray.hit[0] - previousHit[0]) / dt);
      sweepY = limit((ray.hit[1] - previousHit[1]) / dt);
    }
    previousHit = ray && ray.hit;
    waves = waves.filter((wave) => (wave.age += dt) < WAVE_LIFE);

    if (ray || waves.length) {
      const { state } = springs;
      for (let i = 0; i < blockCount; i++) {
        const b = i * BLOCK_STRIDE;
        const s = i * 4;
        const angle = blockData[b] + time * blockData[b + 3];
        const x = Math.cos(angle) * blockData[b + 1] + state[s];
        const y = Math.sin(angle) * blockData[b + 1] + state[s + 1];
        const z = blockData[b + 2] + state[s + 2];
        // Small cubes fly far, the frame of the gate barely moves.
        const ease = i < SEGMENT_COUNT ? 0.3 : 0.6 + 0.9 * blockData[b + 7];

        if (ray) {
          const [ox, oy, oz] = [x - ray.origin[0], y - ray.origin[1], z - ray.origin[2]];
          const [rx, ry, rz] = ray.direction;
          const along = ox * rx + oy * ry + oz * rz;
          const [px, py, pz] = [ox - rx * along, oy - ry * along, oz - rz * along];
          const distance = Math.hypot(px, py, pz);
          if (distance < REACH) {
            const near = 1 - distance / REACH;
            const force = (PUSH * near * near * ease * dt) / Math.max(distance, 0.03);
            const drag = DRAG * near * ease * dt;
            springs.push(i, px * force + sweepX * drag, py * force + sweepY * drag, pz * force + near * 4 * ease * dt);
            springs.heat(i, near * 1.3);
          }
        }
        for (const wave of waves) {
          const [wx, wy] = [x - wave.x, y - wave.y];
          const distance = Math.hypot(wx, wy);
          const crest = 1 - Math.abs(distance - wave.age * WAVE_SPEED) / WAVE_WIDTH;
          if (crest > 0) {
            const strength = crest * (1 - wave.age / WAVE_LIFE);
            const force = (45 * strength * ease * dt) / Math.max(distance, 0.05);
            springs.push(i, wx * force, wy * force, 22 * strength * ease * dt);
            springs.heat(i, strength);
          }
        }
      }
    }
    springs.step(dt);
    gl.bindBuffer(gl.ARRAY_BUFFER, springBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, springs.state);
  };

  const warpSpeed = () => 0.25 + 62 * Math.pow(1 - clamp01(time / 2.4), 3);

  const draw = () => {
    const assemble = clamp01((time - ASSEMBLE_START) / (ASSEMBLE_END - ASSEMBLE_START));
    const open = easeOut((time - OPEN_START) / (OPEN_END - OPEN_START));
    const flash = still ? 0 : Math.exp(-Math.pow((time - OPEN_START - 0.45) * 2.6, 2));
    const ripple = waves.reduce((most, wave) => Math.max(most, 0.22 * (1 - wave.age / WAVE_LIFE)), 0);
    const energy = Math.max(surge, flash * 0.8, ripple);

    const activate = ({ program, uniform }: Program, lightOnly = false) => {
      gl.useProgram(program);
      gl.uniform2f(uniform('uFocal'), focal[0], focal[1]);
      gl.uniform2f(uniform('uShift'), shift[0], shift[1]);
      gl.uniform1f(uniform('uTime'), time);
      gl.uniform1f(uniform('uOpen'), open);
      gl.uniform1f(uniform('uSurge'), energy);
      gl.uniform1f(uniform('uHasReel'), hasReel);
      gl.uniform1f(uniform('uAssemble'), assemble);
      gl.uniform1f(uniform('uDistance'), CAMERA_DISTANCE);
      gl.uniform1f(uniform('uLightOnly'), lightOnly ? 1 : 0);
      gl.uniformMatrix3fv(uniform('uTilt'), false, tilt);
    };
    const drawGate = (lightOnly: boolean) => {
      gl.bindTexture(gl.TEXTURE_2D, reel);
      activate(portal, lightOnly);
      gl.bindVertexArray(portalQuad);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      activate(blocks, lightOnly);
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(blockCubes);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, CUBE_VERTICES, blockCount);
      gl.disable(gl.DEPTH_TEST);
    };

    gl.disable(gl.DEPTH_TEST);
    post.beginScene();
    activate(stars);
    gl.uniform1f(stars.uniform('uTravel'), travel);
    gl.uniform1f(stars.uniform('uDpr'), dpr);
    gl.uniform2f(stars.uniform('uLook'), look.x, look.y);
    const streak = warpSpeed() * 0.09;
    gl.uniform1f(stars.uniform('uStreak'), streak);
    if (streak > 0.06) {
      gl.bindVertexArray(starLines);
      gl.drawArrays(gl.LINES, 0, STAR_COUNT * 2);
    }
    gl.bindVertexArray(starPoints);
    gl.drawArrays(gl.POINTS, 0, STAR_COUNT);
    drawGate(false);

    post.beginLight();
    drawGate(true);

    post.compose({
      center: [shift[0] * 0.5 + 0.5, shift[1] * 0.5 + 0.5],
      radius: focal[1] / CAMERA_DISTANCE / 2,
      time,
      rays: 1.4 + 0.6 * energy,
    });
  };

  const updateTilt = () => {
    tilt = tiltMatrix(0.16 - look.y * 0.16, -0.42 + look.x * 0.22);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    dpr = Math.min(window.devicePixelRatio || 1, width > 1600 ? 1.5 : 2) * quality;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    post.resize(canvas.width, canvas.height);

    // Beside the text on wide screens, above it on narrow ones.
    const wide = width >= 900;
    const radius = wide ? Math.min(height * 0.31, width * 0.2) : Math.min(width * 0.31, height * 0.19);
    shift[0] = wide ? 0.42 : 0;
    shift[1] = wide ? -0.03 : 0.35;
    focal[0] = (radius * CAMERA_DISTANCE) / (width / 2);
    focal[1] = (radius * CAMERA_DISTANCE) / (height / 2);
    updateTilt();
    draw();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const elapsed = now - last;
    last = now;
    // A long gap means the tab was in the background: do not jump ahead.
    const dt = Math.min(elapsed / 1000, 0.05);

    // Give up resolution, at most twice, where the frame rate cannot be kept.
    if (elapsed < 250 && time > ARRIVED) {
      slowFrames = Math.max(0, slowFrames + (elapsed > 24 ? 1 : -1));
      if (slowFrames > 45 && quality > 0.55) {
        quality *= 0.75;
        slowFrames = 0;
        resize();
      }
    }

    time += dt;
    travel = (travel + warpSpeed() * dt) % 40;
    updateReel();
    if (hasReel > 0) hasReel = Math.min(1, hasReel + dt * 1.5);
    surge += ((hopping || video.seeking ? 1 : 0) - surge) * (1 - Math.exp(-dt * 7));
    const follow = 1 - Math.exp(-dt * 3);
    look.x += (look.targetX - look.x) * follow;
    look.y += (look.targetY - look.y) * follow;
    updateTilt();
    updateCubes(dt);
    draw();
  };

  const locate = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = 1 - ((event.clientY - box.top) / box.height) * 2;
    return Math.abs(x) <= 1 && Math.abs(y) <= 1 ? { x, y } : null;
  };
  const onPointerMove = (event: PointerEvent) => {
    cursor = locate(event);
    if (event.pointerType === 'touch') return;
    look.targetX = (event.clientX / window.innerWidth) * 2 - 1;
    look.targetY = 1 - (event.clientY / window.innerHeight) * 2;
  };
  const onPointerDown = (event: PointerEvent) => {
    const point = locate(event);
    if (!point || !running) return;
    const [x, y] = castRay(point.x, point.y).hit;
    waves.push({ x, y, age: 0 });
  };
  const onPointerGone = (event: PointerEvent) => {
    if (event.type !== 'pointerup' || event.pointerType === 'touch') cursor = null;
  };

  const setRunning = (next: boolean) => {
    if (next === running || (still && next)) return;
    running = next;
    if (running) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
      // Autoplay may be refused, e.g. in low power mode. The nebula then stays in the gate.
      video.play().catch(() => {});
    } else {
      cancelAnimationFrame(frame);
      video.pause();
    }
  };

  const onContextLost = () => setRunning(false);

  const listeners = new AbortController();
  const { signal } = listeners;
  window.addEventListener('pointermove', onPointerMove, { passive: true, signal });
  window.addEventListener('pointerup', onPointerGone, { signal });
  window.addEventListener('pointercancel', onPointerGone, { signal });
  document.documentElement.addEventListener('pointerleave', onPointerGone, { signal });
  canvas.addEventListener('pointerdown', onPointerDown, { signal });
  canvas.addEventListener('webglcontextlost', onContextLost, { signal });
  resize();

  return {
    resize,
    setRunning,
    finishArrival() {
      time = Math.max(time, ARRIVED);
      draw();
    },
    destroy: () => {
      setRunning(false);
      listeners.abort();
      for (const { program } of [stars, portal, blocks]) gl.deleteProgram(program);
      geometry.destroy();
      post.destroy();
      gl.deleteTexture(reel);
      releaseContext(gl);
    },
  };
}
