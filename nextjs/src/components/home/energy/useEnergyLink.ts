import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useWormhole } from '../wormhole/WormholeProvider';
import type { EnergyFaceHandle } from './EnergyFace';

/** Without a wormhole: just long enough to see the click land before the page changes. */
export const PRESS_MS = 180;

/** Connects a link with the `EnergyFace` inside it. Spread `handlers` on the link. */
export function useEnergyLink(href: string) {
  const router = useRouter();
  const { prepare, travel } = useWormhole();
  const faceRef = useRef<EnergyFaceHandle>(null);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const onPrepare = useCallback(() => prepare(href), [prepare, href]);

  const onPointerDown = useCallback(
    (event: PointerEvent) => {
      prepare(href);
      if (event.button === 0) faceRef.current?.press({ x: event.clientX, y: event.clientY });
    },
    [prepare, href]
  );

  const onClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      // Leave opening in a new tab or window to the browser.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();

      // Without a pointer, i.e. with the enter key, nothing has been pressed yet.
      if (event.detail === 0) faceRef.current?.press();
      if (travel(href, faceRef.current?.element() ?? event.currentTarget)) return;
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => router.push(href), PRESS_MS);
    },
    [router, travel, href]
  );

  return { faceRef, handlers: { onMouseEnter: onPrepare, onFocusCapture: onPrepare, onPointerDown, onClick } };
}
