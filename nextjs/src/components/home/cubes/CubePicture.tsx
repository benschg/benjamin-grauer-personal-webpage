'use client';

import { useEffect, useRef, useState } from 'react';
import { getImageProps } from 'next/image';
import { Box } from '@mui/material';
import { useMotionPaused } from '../motion';
import { createCubeWall, type CubeWall } from './createCubeWall';

/** Seconds between two glitches. They come by themselves, whatever the cursor does. */
const GLITCH_PAUSE = { min: 7, max: 15 };

interface CubePictureProps {
  src: string;
  alt: string;
  /** How wide the picture is shown. With this, the browser gets to choose between optimized sizes. */
  sizes?: string;
  /** Fills the frame or shows the whole picture, like object-fit. */
  fit?: 'cover' | 'contain';
  /** What to keep in view when the picture is cropped, from the top left (0, 0) to the bottom right (1, 1). */
  focus?: [x: number, y: number];
}

/**
 * A picture made of cubes: it assembles when it scrolls into view, comes apart under the
 * cursor and, independently, glitches now and then. The plain image is always there underneath, and stays
 * visible without JavaScript or WebGL and for visitors who prefer reduced motion.
 */
const CubePicture = ({ src, alt, sizes, fit = 'cover', focus: [focusX, focusY] = [0.5, 0.5] }: CubePictureProps) => {
  const optimized = sizes ? getImageProps({ src, alt, sizes, fill: true }).props : undefined;
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<CubeWall | null>(null);
  const pausedRef = useRef(false);
  const [live, setLive] = useState(false);
  const paused = useMotionPaused();

  useEffect(() => {
    pausedRef.current = paused;
    sceneRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    const frame = frameRef.current;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!frame || !image || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop = () => {};
    let near = false;

    const start = async () => {
      stop();
      if (reducedMotion.matches || !near) return;
      const listeners = new AbortController();
      const { signal } = listeners;
      stop = () => listeners.abort();

      try {
        image.loading = 'eager';
        await image.decode();
      } catch {
        return;
      }
      if (signal.aborted) return;

      // Only pictures that are still to come start out empty. One that is already on
      // screen, or was scrolled past while loading, is left as it is.
      const present = image.getBoundingClientRect().top < window.innerHeight;
      const scene = createCubeWall(canvas, image, {
        present,
        cell: 15,
        reach: 78,
        fit,
        focus: [focusX, focusY],
        order: (_, y) => y,
        from: [0, 20, 60],
        spread: [150, 130, 260],
      });
      if (!scene) return;
      sceneRef.current = scene;
      scene.setPaused(pausedRef.current);
      setLive(true);

      let visible = false;
      let timer = 0;
      const scheduleGlitch = () => {
        const seconds = GLITCH_PAUSE.min + Math.random() * (GLITCH_PAUSE.max - GLITCH_PAUSE.min);
        timer = window.setTimeout(() => {
          if (visible && !document.hidden) scene.glitch();
          scheduleGlitch();
        }, seconds * 1000);
      };
      scheduleGlitch();

      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          // Different limits for coming and going, so that it does not flip back and forth.
          if (entry.intersectionRatio >= 0.35) visible = true;
          else if (entry.intersectionRatio <= 0.12) visible = false;
          else return;
          scene.setPresent(visible);
        },
        { threshold: [0, 0.12, 0.35] }
      );
      visibilityObserver.observe(frame);
      const resizeObserver = new ResizeObserver(() => scene.resize());
      resizeObserver.observe(canvas);

      const track = (event: PointerEvent) => {
        const box = canvas.getBoundingClientRect();
        scene.setCursor({ x: event.clientX - box.left, y: event.clientY - box.top });
      };
      const release = () => scene.setCursor(null);
      frame.addEventListener('pointermove', track, { signal, passive: true });
      frame.addEventListener('pointerdown', track, { signal, passive: true });
      frame.addEventListener('pointerleave', release, { signal });
      frame.addEventListener('pointercancel', release, { signal });
      // Without a context the canvas is blank, so go back to the plain image.
      canvas.addEventListener('webglcontextlost', () => stop(), { signal });

      signal.addEventListener('abort', () => {
        window.clearTimeout(timer);
        visibilityObserver.disconnect();
        resizeObserver.disconnect();
        scene.destroy();
        sceneRef.current = null;
        setLive(false);
      });
    };

    // Browsers only allow a few of these at once, so wait until the picture is about to be seen.
    const approachObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        approachObserver.disconnect();
        near = true;
        void start();
      },
      { rootMargin: '100% 0px' }
    );
    approachObserver.observe(frame);
    const restart = () => void start();
    reducedMotion.addEventListener('change', restart);
    return () => {
      approachObserver.disconnect();
      reducedMotion.removeEventListener('change', restart);
      stop();
    };
  }, [fit, focusX, focusY]);

  return (
    <Box ref={frameRef} sx={{ position: 'relative', height: '100%', overflow: 'hidden' }}>
      <Box
        component="img"
        ref={imageRef}
        loading="lazy"
        sizes={optimized?.sizes}
        srcSet={optimized?.srcSet}
        src={optimized?.src ?? src}
        alt={alt}
        style={{ objectFit: fit, objectPosition: `${focusX * 100}% ${focusY * 100}%` }}
        sx={{ display: 'block', width: '100%', height: '100%', opacity: live ? 0 : 1 }}
      />
      <Box
        component="canvas"
        ref={canvasRef}
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          visibility: live ? 'visible' : 'hidden',
        }}
      />
    </Box>
  );
};

export default CubePicture;
