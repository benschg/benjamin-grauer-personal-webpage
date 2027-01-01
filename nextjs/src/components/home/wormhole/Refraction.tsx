import type { Ref } from 'react';
import type { Lens } from './flight';

const MAP_SIZE = 256;
/**
 * An SVG filter that bends a page like a lens. That is the only way to refract a real page, as
 * the browser does not give its pixels to WebGL.
 */
export function Refraction({ id, ref }: { id: string; ref: Ref<SVGFilterElement> }) {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: 'absolute' }}>
      <filter ref={ref} id={id} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodColor="#808080" result="flat" />
        <feImage preserveAspectRatio="none" result="lens" />
        <feMerge result="map">
          <feMergeNode in="flat" />
          <feMergeNode in="lens" />
        </feMerge>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** How far a lens moves a point, by its distance from the middle. Both are parts of its radius. */
export type LensShape = (distance: number) => number;
/** Strong in the middle, and soft at the edge. */
export const FUNNEL: LensShape = (r) => r * Math.pow(1 - r, 3);
/** Like looking into a glass ball. */
export const BALL: LensShape = (r) => r * (1 - r * r);

/** Loads the shape of a lens, as an image with the horizontal movement in red and the vertical one in green. */
export function shapeLens(filter: SVGFilterElement | null, shape: LensShape) {
  const image = filter?.querySelector('feImage');
  if (!image || image.hasAttribute('href')) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = MAP_SIZE;
  const context = canvas.getContext('2d');
  if (!context) return;
  const pixels = context.createImageData(MAP_SIZE, MAP_SIZE);
  const strongest = Math.max(...Array.from({ length: 200 }, (_, i) => shape(i / 200)));
  for (let i = 0; i < MAP_SIZE * MAP_SIZE; i++) {
    const x = (((i % MAP_SIZE) + 0.5) / MAP_SIZE) * 2 - 1;
    const y = ((Math.floor(i / MAP_SIZE) + 0.5) / MAP_SIZE) * 2 - 1;
    const distance = Math.max(Math.hypot(x, y), 1e-6);
    const amount = distance < 1 ? shape(distance) / distance / strongest : 0;
    pixels.data.set([128 + 127 * x * amount, 128 + 127 * y * amount, 128, 255], i * 4);
  }
  context.putImageData(pixels, 0, 0);
  image.setAttribute('href', canvas.toDataURL());
}

export function setLens(filter: SVGFilterElement | null, { x, y, radius, offset }: Lens, size: { width: number; height: number }) {
  if (!filter) return;
  const set = (element: Element, values: Record<string, number>) => {
    for (const [name, value] of Object.entries(values)) element.setAttribute(name, value.toFixed(2));
  };
  set(filter, { x: 0, y: 0, ...size });
  set(filter.querySelector('feImage')!, { x: x - radius, y: y - radius, width: radius * 2, height: radius * 2 });
  set(filter.querySelector('feDisplacementMap')!, { scale: 2 * offset });
}
