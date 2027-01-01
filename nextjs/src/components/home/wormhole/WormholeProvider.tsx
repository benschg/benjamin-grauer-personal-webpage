'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { space } from '../colors';
import { isMotionPaused } from '../motion';
import { copyPage, decodeImages } from './copyPage';
import type { Storm } from './createStorm';
import { PINCH_SECONDS, flight, paceOf } from './flight';
import { BALL, FUNNEL, Refraction, setLens, shapeLens } from './Refraction';

interface Wormhole {
  /** Loads the next page ahead, e.g. when a link is hovered. */
  prepare: (href: string) => void;
  /** Flies through a button into another page. Returns false if that is not possible, so that the caller can just go there. */
  travel: (href: string, button: HTMLElement) => boolean;
}

const WormholeContext = createContext<Wormhole>({ prepare: () => {}, travel: () => false });
export const useWormhole = () => useContext(WormholeContext);

/** The next page usually is there within this time. It is smoother to start only then. */
const HEAD_START_MS = 250;
/** The longest time to wait for the images on the next page. */
const MAX_IMAGES_MS = 400;
/** If the next page takes longer than this, it just appears once it is there. */
const MAX_WAIT_MS = 8000;
/** Bending pages is a lot of work for some browsers. After this many slow frames, go on without it. */
const MAX_SLOW_FRAMES = 6;

const RIM_SIZE = 1000;
const RIM = [
  // A reflection at the top left, a weaker one at the bottom right, and the thin edge of the glass.
  'radial-gradient(closest-side, transparent 97.6%, rgba(225, 242, 255, 0.9) 99%, transparent 100%)',
  'radial-gradient(circle at 60% 62%, transparent 56%, rgba(190, 226, 255, 0.34) 74%)',
  'radial-gradient(circle at 42% 40%, transparent 62%, rgba(255, 150, 90, 0.2) 80%)',
].join(', ');

const isStill = () => isMotionPaused() || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const preventDefault = (event: Event) => event.preventDefault();

export function WormholeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pastRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stormRef = useRef<Storm | null>(null);
  const pastLensRef = useRef<SVGFilterElement>(null);
  const nextLensRef = useRef<SVGFilterElement>(null);
  const frameRef = useRef(0);
  const targetRef = useRef<string | null>(null);
  const arrivedRef = useRef(false);
  const canBendRef = useRef(true);
  /** Flights since the site was loaded. */
  const flightsRef = useRef(0);

  const land = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    targetRef.current = null;
    arrivedRef.current = false;
    window.removeEventListener('wheel', preventDefault);
    window.removeEventListener('touchmove', preventDefault);
    pageRef.current?.removeAttribute('style');
    pastRef.current?.replaceChildren();
    if (stageRef.current) stageRef.current.style.display = 'none';
    if (rimRef.current) rimRef.current.style.display = 'none';
    if (canvasRef.current) canvasRef.current.style.display = 'none';
    stormRef.current?.rest();
  }, []);

  useLayoutEffect(() => {
    pathnameRef.current = pathname;
    if (targetRef.current === null) return;
    if (pathname === targetRef.current) arrivedRef.current = true;
    // Somewhere else, e.g. with the back button.
    else land();
  }, [pathname, land]);

  useEffect(() => land, [land]);

  const wormhole = useMemo<Wormhole>(
    () => ({
      prepare(href) {
        if (isStill()) return;
        router.prefetch(href);
        shapeLens(pastLensRef.current, FUNNEL);
        shapeLens(nextLensRef.current, BALL);
        void import('./createStorm').then(({ createStorm }) => {
          if (!canvasRef.current || targetRef.current !== null) return;
          stormRef.current ??= createStorm(canvasRef.current);
          // The first time is slow, so do it before it matters.
          for (const burst of [-1, 1]) {
            stormRef.current?.draw({ center: { x: 0, y: 0 }, radius: 9, pull: 0.5, burst, end: 0, time: 0 });
          }
        });
      },

      travel(href, button) {
        const [page, stage, past, rim] = [pageRef.current, stageRef.current, pastRef.current, rimRef.current];
        const target = new URL(href, window.location.href).pathname;
        if (targetRef.current !== null) return true;
        if (!page || !stage || !past || !rim || isStill() || target === pathnameRef.current) return false;

        targetRef.current = target;
        const pace = paceOf(flightsRef.current++);
        const headStart = HEAD_START_MS / pace;
        window.addEventListener('wheel', preventDefault, { passive: false });
        window.addEventListener('touchmove', preventDefault, { passive: false });
        const box = button.getBoundingClientRect();
        const from = { x: box.left + box.width / 2, y: box.top + box.height / 2 };

        const place = (time: number, clock: number) => {
          const size = { width: window.innerWidth, height: window.innerHeight };
          const now = flight(time, from, size);
          const { next } = now;
          past.style.transformOrigin = `${from.x}px ${from.y}px`;
          const shakeX = now.shake * Math.sin(clock * 71);
          const shakeY = now.shake * Math.sin(clock * 89 + 1);
          past.style.transform = `translate(${shakeX}px, ${shakeY}px) scale(${now.past.zoom})`;
          past.style.filter = canBendRef.current ? 'url(#wormhole-past)' : '';
          setLens(pastLensRef.current, now.past.lens, size);

          const isOpen = now.radius > 1;
          // Until it is needed, the next page is there in full but too faint to be seen. So the browser
          // draws it ahead, which would interrupt the flight otherwise.
          page.style.opacity = isOpen ? '1' : '0.001';
          page.style.transform = !isOpen ? 'none' : `translate(${from.x - next.x * next.scale}px, ${from.y - next.y * next.scale}px) scale(${next.scale})`;
          page.style.clipPath = !isOpen ? 'none' : `circle(${now.radius / next.scale}px at ${next.x}px ${next.y}px)`;
          page.style.filter = canBendRef.current ? 'url(#wormhole-next)' : '';
          setLens(nextLensRef.current, next.lens, size);

          rim.style.display = isOpen ? 'block' : 'none';
          rim.style.transform = `translate(${from.x - RIM_SIZE / 2}px, ${from.y - RIM_SIZE / 2}px) scale(${(now.radius * 2) / RIM_SIZE})`;
          stormRef.current?.draw({ ...now, center: from, time: clock });
          return now.done;
        };

        const fly = () => {
          const start = performance.now();
          let last = start;
          let time = 0;
          let calmFrames = 0;
          let slowFrames = 0;
          let images: 'unknown' | 'loading' | 'ready' = 'unknown';
          const tick = (now: number) => {
            const elapsed = now - last;
            last = now;
            const waited = now - start;
            if (arrivedRef.current && images === 'unknown') {
              images = 'loading';
              // Only bend what is on the screen. Pages can be very tall.
              page.style.height = '100vh';
              page.style.overflow = 'clip';
              void decodeImages(page, MAX_IMAGES_MS).then(() => (images = 'ready'));
            }
            if (images === 'ready') calmFrames = elapsed < 30 ? calmFrames + 1 : 0;
            const isReady = images === 'ready' && (calmFrames >= 2 || waited > headStart + MAX_IMAGES_MS);
            if (waited > MAX_WAIT_MS && !arrivedRef.current) {
              land();
              return;
            }
            if (isReady || time > 0 || waited > headStart) {
              if (time > 0 && isReady && elapsed > 40 && ++slowFrames > MAX_SLOW_FRAMES) canBendRef.current = false;
              time += Math.min(elapsed / 1000, 0.05) * pace;
              // Stay pinched in until there is somewhere to go.
              if (!isReady) time = Math.min(time, PINCH_SECONDS);
              if (place(time, (waited / 1000) * pace)) {
                land();
                return;
              }
            }
            frameRef.current = requestAnimationFrame(tick);
          };
          frameRef.current = requestAnimationFrame(tick);
        };

        // The copy goes behind the page, and replaces it once it is complete.
        stage.style.display = 'block';
        page.style.position = 'relative';
        page.style.zIndex = '1';
        page.style.transformOrigin = '0 0';
        // Pages can be see-through, as they rely on the background of the body.
        page.style.minHeight = '100vh';
        page.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
        void copyPage(page, past, button.closest('a')).then(() => {
          if (targetRef.current !== target) return;
          page.style.willChange = 'transform';
          place(0, 0);
          if (canvasRef.current && stormRef.current) canvasRef.current.style.display = 'block';
          router.push(href);
          fly();
        });
        return true;
      },
    }),
    [router, land]
  );

  return (
    <WormholeContext value={wormhole}>
      <Refraction id="wormhole-past" ref={pastLensRef} />
      <Refraction id="wormhole-next" ref={nextLensRef} />
      <div
        ref={stageRef}
        data-wormhole
        aria-hidden
        inert
        style={{ display: 'none', position: 'fixed', inset: 0, overflow: 'hidden', backgroundColor: space.void }}
      >
        <div ref={pastRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }} />
      </div>
      <div ref={pageRef}>{children}</div>
      <div
        ref={rimRef}
        aria-hidden
        style={{
          display: 'none',
          position: 'fixed',
          top: 0,
          left: 0,
          width: RIM_SIZE,
          height: RIM_SIZE,
          zIndex: 10000,
          borderRadius: '50%',
          pointerEvents: 'none',
          background: RIM,
          boxShadow: '0 0 60px 10px rgba(0, 0, 0, 0.55), 0 0 22px rgba(159, 216, 255, 0.55)',
          willChange: 'transform',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{
          display: 'none',
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 10001,
          pointerEvents: 'none',
        }}
      />
    </WormholeContext>
  );
}
