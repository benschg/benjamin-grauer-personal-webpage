/** Positions are in CSS pixels from the middle of the sphere, with y pointing up. */
const COMMON = `
uniform vec2 uSize, uCenter;
uniform float uRadius;  // of the sphere
uniform float uPull;    // from 0 to 1 while the page is pinched in
uniform float uBurst;   // seconds since the sphere broke through, negative before
uniform float uEnd;     // from 0 to 1 while the next page takes over
uniform float uTime;
`;

export const SCREEN_VS = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;

/** Light: everything is sucked in, flashes, and then burns around the sphere. */
export const LIGHT_FS = `#version 300 es
precision highp float;
${COMMON}
uniform float uDpr;
out vec4 outColor;
const vec3 EMBER = vec3(1.0, 0.36, 0.10), HOT = vec3(1.0, 0.80, 0.56), ICE = vec3(0.45, 0.76, 1.0);

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

/** Thin lines of light that run along the radius, inwards or outwards. */
float streaks(float angle, float away, float count, float run) {
  float cell = angle / 6.2831853 * count;
  float id = mod(floor(cell), count);
  float across = abs(fract(cell) - 0.5) * 2.0;
  float along = fract(log(away + 20.0) * 0.8 + run * (0.7 + 0.6 * hash(id)) + hash(id + 7.0));
  // Thin, with a long tail and a soft head.
  float width = mix(0.12, 0.5, hash(id + 5.0));
  float line = pow(along, 5.0) * (1.0 - smoothstep(0.86, 1.0, along)) * 1.8;
  return exp(-across * across / (width * width)) * line * step(0.35, hash(id + 3.0));
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr - vec2(uCenter.x, uSize.y - uCenter.y);
  float away = length(p);
  vec2 dir = p / max(away, 0.001);
  float angle = atan(p.y, p.x) + 3.14159265;
  float unit = min(uSize.x, uSize.y);
  float far = length(uSize);
  float outside = smoothstep(uRadius - 1.5, uRadius + 1.5, away);
  vec3 light = vec3(0.0);

  if (uBurst < 0.0) {
    float charge = uPull * uPull;
    light += mix(EMBER, HOT, 0.4) * streaks(angle, away, 150.0, uTime * 1.5) * uPull * 1.3 * exp(-away / (unit * 0.42));
    light += EMBER * charge * 0.9 * exp(-away / (unit * 0.085));
    light += (HOT * 1.6 + ICE * 0.5) * charge * exp(-away / (4.0 + 11.0 * charge));
  } else {
    float flash = exp(-uBurst * 6.5);
    light += (HOT * 1.9 + ICE * 0.5) * flash * exp(-away / (unit * 0.24)) + HOT * 0.32 * exp(-uBurst * 11.0);
    // A streak across the whole screen, like in the lens of a film camera.
    light += ICE * flash * 1.5 * exp(-abs(p.y) / 2.5) * exp(-abs(p.x) / (unit * 0.75));

    // Two shockwaves: a sharp white one, and a slower one of fire.
    float front = far * 1.1 * (1.0 - exp(-uBurst * 2.3));
    float behind = front - away;
    light += (ICE + 0.6) * exp(-uBurst * 2.6) * (exp(-abs(behind) / 3.0) + 0.35 * step(0.0, behind) * exp(-behind / 50.0));
    float fire = away - front * 0.55;
    light += EMBER * exp(-uBurst * 3.2) * exp(-fire * fire / (unit * unit * 0.006)) * (0.4 + noise(dir * 7.0 + uTime));

    // The burning ring around the sphere. The side that turns towards us is brighter.
    float x = (away - uRadius) / (uRadius + 1.0);
    float glow = x > 0.0 ? exp(-x * 5.5) : exp(x * 38.0);
    vec2 swirl = turn(uTime * 2.6 - x * 5.0) * dir;
    float flames = noise(swirl * 3.2 + x * 2.0) * 0.65 + noise(swirl * 9.0 - x * 7.0) * 0.5;
    float beam = 0.72 + 0.5 * dot(dir, normalize(vec2(-0.8, 0.45)));
    vec3 heat = mix(EMBER, HOT, smoothstep(0.35, 0.95, glow * (0.5 + flames)));
    light += heat * glow * (0.25 + 1.7 * flames * flames) * beam * 1.25;
    light += HOT * 1.1 * beam * exp(-abs(away - uRadius) / (1.5 + uRadius * 0.008));

    // God rays.
    float rays = noise(turn(uTime * 0.25) * dir * 9.0) * noise(turn(-uTime * 0.35) * dir * 17.0 + 4.0);
    light += mix(EMBER, HOT, 0.3) * rays * outside * (0.9 + 2.2 * flash) * exp(-max(x, 0.0) * uRadius / (unit * 0.3 + uRadius * 0.35));
    light += HOT * streaks(angle, away, 190.0, -uTime * 1.7) * outside * 0.8 * exp(-uBurst * 1.1);
  }
  light *= 1.0 - uEnd;

  // The page we leave falls into the dark, so that the light stands out.
  float dusk = uBurst < 0.0 ? uPull : 1.0;
  float shade = dusk * outside * mix(0.28, 0.72, smoothstep(0.0, unit * 0.9, away - uRadius));
  outColor = vec4(1.0 - exp(-light * 1.35), shade * (1.0 - uEnd));
}`;

/** Cubes: they are sucked in, blown out again, and some of them stay in orbit. */
export const CUBE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aPath;  // angle, distance, delay, size
layout(location = 3) in vec4 aSpin;  // axis, role
${COMMON}
out vec3 vColor;
out vec3 vPlace;  // position on the screen, and whether it is behind the sphere

mat3 rotation(vec3 axis, float a) {
  float c = cos(a), s = sin(a), t = 1.0 - c;
  return mat3(t * axis.x * axis.x + c, t * axis.x * axis.y + s * axis.z, t * axis.x * axis.z - s * axis.y,
              t * axis.x * axis.y - s * axis.z, t * axis.y * axis.y + c, t * axis.y * axis.z + s * axis.x,
              t * axis.x * axis.z + s * axis.y, t * axis.y * axis.z - s * axis.x, t * axis.z * axis.z + c);
}

void main() {
  float unit = min(uSize.x, uSize.y);
  vec3 axis = normalize(aSpin.xyz);
  float size = aPath.w * unit * 0.022;
  vec3 middle;
  float heat;

  if (uBurst < 0.0) {
    float s = clamp((uPull - aPath.z * 0.35) / (1.0 - aPath.z * 0.35), 0.0, 1.0);
    float fall = s * s;
    float away = aPath.y * unit * 0.95 * (1.0 - fall);
    float a = aPath.x + 2.6 * fall * (1.3 - aPath.y * 0.5);
    middle = vec3(cos(a) * away, sin(a) * away, axis.z * unit * 0.3 * (1.0 - fall));
    size *= smoothstep(0.0, 0.3, s) * (1.0 - 0.75 * fall);
    heat = fall;
  } else {
    float orbit = step(aSpin.w, 0.5);
    float blast = 1.0 - exp(-uBurst * 2.4);
    vec3 out3 = normalize(vec3(cos(aPath.x), sin(aPath.x), axis.z * 0.9));
    vec3 thrown = out3 * (uRadius * 0.9 + unit * (0.25 + aPath.y * 1.1) * blast);

    float a = aPath.x + uBurst * (2.9 - aPath.y);
    float away = uRadius * (1.22 + 0.75 * aPath.y) + unit * 0.02;
    vec3 ring = vec3(cos(a) * away, sin(a) * away * 0.24 + axis.y * uRadius * 0.05, -sin(a) * away);
    ring.xy = mat2(0.94, 0.34, -0.34, 0.94) * ring.xy;
    middle = mix(thrown, ring, orbit);

    size *= mix(1.25 * (1.0 - smoothstep(0.5, 1.25, uBurst)), 0.45 + 3.2 * uRadius / unit, orbit);
    size *= smoothstep(0.0, 0.08, uBurst) * (1.0 - uEnd);
    heat = exp(-uBurst * 2.2);
  }

  mat3 spin = rotation(axis, aPath.x * 5.0 + uTime * (2.0 + 3.0 * aPath.z));
  vec3 normal = spin * aNormal;
  vec3 p = middle + spin * aPos * size;

  // The light comes from the middle.
  float lit = max(dot(normal, -normalize(middle + 0.001)), 0.0);
  float front = max(normal.z, 0.0);
  vec3 ember = vec3(1.0, 0.42, 0.14), hot = vec3(1.0, 0.86, 0.66);
  vColor = vec3(0.13, 0.065, 0.05) + vec3(0.30, 0.17, 0.12) * front * (0.6 + 0.4 * normal.y)
         + mix(ember, hot, heat) * (lit * 1.25 + heat * 0.65);

  float focal = unit * 1.1 + uRadius * 3.0;
  float w = max((focal - p.z) / focal, 0.05);
  vPlace = vec3(p.xy / w, middle.z < 0.0 ? 1.0 : 0.0);
  vec2 screen = (vPlace.xy + vec2(uCenter.x, uSize.y - uCenter.y)) / uSize * 2.0 - 1.0;
  gl_Position = vec4(screen, clamp(-p.z / (focal * 4.0), -0.99, 0.99), 1.0);
}`;

export const CUBE_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in vec3 vPlace;
uniform float uRadius;
out vec4 outColor;
void main() {
  if (vPlace.z > 0.5 && length(vPlace.xy) < uRadius) discard;
  outColor = vec4(min(vColor, 1.0), 1.0);
}`;
