/** Shared perspective: the vanishing point sits at the centre of the gate, not of the canvas. */
const PROJECT = `
uniform vec2 uFocal;
uniform vec2 uShift;
vec4 project(vec3 p) {
  const float n = 0.05, f = 60.0;
  float w = -p.z;
  return vec4(p.xy * uFocal + uShift * w, ((f + n) * w - 2.0 * f * n) / (f - n), w);
}
`;

export const STAR_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aStar; // xy, depth, brightness
layout(location = 1) in float aEnd;
uniform float uTravel, uStreak, uDpr;
uniform vec2 uLook;
out float vLight;
${PROJECT}
const float DEPTH = 40.0;
void main() {
  float z = mod(aStar.z - uTravel, DEPTH) + 0.3;
  float fade = smoothstep(DEPTH, DEPTH * 0.55, z) * smoothstep(0.3, 2.0, z);
  z += aEnd * uStreak;
  vLight = aStar.w * fade * (1.0 - aEnd);
  gl_Position = project(vec3(aStar.xy + uLook * z * 0.05, -z));
  gl_PointSize = uDpr * clamp(20.0 * aStar.w / z, 1.0, 2.0);
}`;

export const STAR_FS = `#version 300 es
precision mediump float;
in float vLight;
out vec4 outColor;
void main() {
  outColor = vec4(vec3(1.0, 0.93, 0.87) * vLight, 0.0);
}`;

export const PORTAL_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
uniform mat3 uTilt;
uniform float uDistance;
out vec2 vP;
${PROJECT}
void main() {
  vP = aPos * 2.6;
  gl_Position = project(uTilt * vec3(vP, 0.0) - vec3(0.0, 0.0, uDistance));
}`;

/** What is on the other side: the reel, or a procedural ember nebula until it has loaded. */
export const PORTAL_FS = `#version 300 es
precision highp float;
in vec2 vP;
uniform sampler2D uReel;
uniform float uTime, uOpen, uSurge, uHasReel, uLightOnly;
out vec4 outColor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
  return s;
}
vec3 nebula(vec2 p) {
  float n = fbm(p * 2.2 + fbm(p * 1.7 + uTime * 0.05) * 2.0);
  return mix(vec3(0.10, 0.01, 0.005), vec3(1.0, 0.30, 0.06), smoothstep(0.35, 0.8, n))
       + vec3(1.0, 0.65, 0.3) * pow(smoothstep(0.55, 0.95, n), 2.0);
}

void main() {
  float r = length(vP);
  vec2 dir = vP / max(r, 1e-4);

  // The surface ripples outwards like water, much harder while the gate changes destination.
  float wave = sin(r * 26.0 - uTime * 3.0) * (0.004 + 0.05 * uSurge) * smoothstep(0.0, 0.25, r);
  vec2 q = vP + dir * wave;
  vec2 uv = vec2(0.5 + q.x * 0.5 * 9.0 / 16.0, 0.5 - q.y * 0.5) * 0.98 + 0.01;

  vec3 view = mix(nebula(q), texture(uReel, uv).rgb, uHasReel);
  vec3 ambient = mix(vec3(0.75, 0.22, 0.06), textureLod(uReel, vec2(0.5), 12.0).rgb, uHasReel);
  vec3 energy = mix(vec3(1.0, 0.62, 0.36), ambient * 1.6, 0.35);

  float flare = uSurge * (0.35 + 0.65 * smoothstep(0.25, 0.7, fbm(vP * 3.0 + fbm(vP * 2.0 - uTime * 0.6) * 2.5)));
  view = mix(view, energy, clamp(flare, 0.0, 0.9));
  view *= 1.0 - 0.45 * smoothstep(0.6, 1.0, r);

  if (uLightOnly > 0.5) {
    // What the god rays are made of: the open gate, and light spilling out past its frame.
    float lamp = smoothstep(uOpen, uOpen * 0.55, r) * 0.45 + exp(-max(r - uOpen, 0.0) * 2.4) * uOpen;
    // Only the hue of the view counts, so that bright and dark clips shine alike.
    vec3 hue = ambient / max(max(ambient.r, max(ambient.g, ambient.b)), 0.12);
    outColor = vec4((hue * 0.75 + energy * (0.15 + 0.4 * uSurge)) * lamp * smoothstep(2.6, 1.7, r), 1.0);
    return;
  }

  float edge = 0.02 + 0.03 * noise(dir * 6.0 + uTime);
  float inside = 1.0 - smoothstep(uOpen - edge, uOpen, r);
  float rim = exp(-abs(r - uOpen) * 24.0) * smoothstep(0.0, 0.05, uOpen);
  float halo = exp(-max(r - 1.0, 0.0) * 2.6) * smoothstep(2.6, 1.6, r) * uOpen * (1.0 - inside);

  vec3 color = view * inside + energy * rim * 0.9 + (ambient * 0.5 + energy * 0.12 * (1.0 + 2.0 * uSurge)) * halo;
  outColor = vec4(color, inside);
}`;

export const BLOCK_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aOrbit; // angle, radius, z, angular speed
layout(location = 3) in vec4 aShape; // size xyz, seed
layout(location = 4) in vec2 aKind;  // tumble amount, beacon index (-1 = none)
layout(location = 5) in vec4 aSpring; // offset, heat
uniform mat3 uTilt;
uniform float uDistance, uTime, uAssemble;
out vec3 vPos, vNormal, vFace;
out float vSeed, vBeacon, vSettled, vHeat;
${PROJECT}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void main() {
  // Every block has its own window within the overall assembly.
  float p = clamp((uAssemble - aShape.w * 0.55) / 0.45, 0.0, 1.0);
  float away = pow(1.0 - p, 3.0);

  vec3 v = aPos * aShape.xyz * (1.0 + 0.25 * aSpring.w);
  vec3 n = aNormal;
  float tumble = aKind.x * (uTime * 0.35 + aShape.w * 40.0) + away * 9.0 * (aShape.w - 0.3)
               + length(aSpring.xyz) * 5.0 * (aShape.w - 0.5) * (1.0 + aKind.x);
  mat2 a = rot(tumble), b = rot(tumble * 0.7);
  v.yz = a * v.yz; n.yz = a * n.yz;
  v.xz = b * v.xz; n.xz = b * n.xz;

  float theta = aOrbit.x + uTime * aOrbit.w - away * 2.4;
  float radius = aOrbit.y + away * (2.0 + 5.0 * aShape.w);
  v.x += radius;
  mat2 o = rot(theta);
  v.xy = o * v.xy; n.xy = o * n.xy;
  v.z += aOrbit.z - away * 14.0;
  v += aSpring.xyz;

  vPos = v; vNormal = n; vFace = aPos;
  vSeed = aShape.w; vBeacon = aKind.y; vSettled = smoothstep(0.0, 0.35, p); vHeat = aSpring.w;
  gl_Position = project(uTilt * v - vec3(0.0, 0.0, uDistance));
}`;

/** Dark basalt, lit mostly by whatever is currently visible through the gate. */
export const BLOCK_FS = `#version 300 es
precision highp float;
in vec3 vPos, vNormal, vFace;
in float vSeed, vBeacon, vSettled, vHeat;
uniform sampler2D uReel;
uniform float uTime, uOpen, uSurge, uHasReel, uAssemble, uLightOnly;
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  float r = length(vPos.xy);
  vec2 out2 = vPos.xy / max(r, 1e-4);

  vec2 uv = vec2(0.5 + out2.x * 0.4 * 9.0 / 16.0, 0.5 - out2.y * 0.4);
  vec3 through = mix(vec3(0.95, 0.30, 0.08), textureLod(uReel, uv, 7.0).rgb * 1.5 + 0.06, uHasReel);
  through = mix(through, vec3(1.0, 0.68, 0.42), 0.6 * uSurge) * uOpen;

  float d = max(r - 0.95, 0.0);
  vec3 toLight = normalize(vec3(-out2, 0.25 - vPos.z));
  float lit = max(dot(n, toLight), 0.0) / (1.0 + d * d * 14.0);
  float key = max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0);

  float shade = 0.65 + 0.7 * fract(vSeed * 37.0);
  vec3 color = vec3(0.060, 0.050, 0.050) * shade * (0.35 + 2.2 * key)
             + through * lit * 1.5
             + through * 0.10 * max(n.z, 0.0) / (1.0 + d * 6.0)
             + through * 0.9 * pow(max(dot(n, normalize(toLight + vec3(0.0, 0.0, 1.0))), 0.0), 24.0) / (1.0 + d * 3.0);

  // Worn, brighter edges on the face.
  vec3 f = abs(vFace) * 2.0;
  vec3 e = smoothstep(0.86, 1.0, f) * (1.0 - abs(step(0.999, f)));
  float edge = max(e.x, max(e.y, e.z));
  color *= 1.0 + 0.9 * edge;

  // A few cubes smoulder by themselves, and all of them light up where they were touched.
  float ember = step(0.93, fract(vSeed * 91.7)) * (0.55 + 0.45 * sin(uTime * 0.9 + vSeed * 60.0)) * uOpen;
  vec3 glow = vec3(1.0, 0.42, 0.14) * ember * (0.18 + edge)
            + mix(vec3(0.16, 0.50, 1.0), vec3(0.80, 0.95, 1.0), vHeat) * vHeat * (0.22 + 1.5 * edge);

  // Beacons light up one after the other while the gate assembles.
  if (vBeacon >= 0.0 && vNormal.z > 0.5) {
    float on = smoothstep(0.0, 0.04, uAssemble - 0.62 - vBeacon * 0.035);
    float bar = smoothstep(0.62, 0.5, f.x) * smoothstep(0.34, 0.22, f.y);
    glow += vec3(1.0, 0.45, 0.16) * bar * on * (1.1 + 0.8 * uSurge + 0.15 * sin(uTime * 1.3 + vBeacon));
  }
  // For the god rays the cubes are black, apart from what glows.
  color = uLightOnly > 0.5 ? glow * 0.8 : color + glow;
  outColor = vec4(color * vSettled, vSettled);
}`;
