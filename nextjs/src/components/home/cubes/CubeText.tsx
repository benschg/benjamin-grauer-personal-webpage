'use client';

import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { useMotionPaused } from '../motion';
import { createCubeWall, type CubeWall } from './createCubeWall';

/** Room around the letters for cubes on their way. */
const MARGIN = 170;

// Until the cubes are ready the text is held back, but never for long: it shows up by
// itself if the script is late or missing.
const reveal = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

type Mode = 'waiting' | 'cubes' | 'plain';

/** Paints the letters of `text` exactly where the browser has put them. */
function paintText(text: HTMLElement, left: number, top: number, width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  const style = getComputedStyle(text);
  context.scale(scale, scale);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.fillStyle = '#fff';
  const ascent = context.measureText('H').fontBoundingBoxAscent;

  const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const letters = node.textContent ?? '';
    for (let i = 0; i < letters.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      const letter = style.textTransform === 'uppercase' ? letters[i].toUpperCase() : letters[i];
      context.fillText(letter, box.left - left, box.top - top + ascent);
    }
  }
  return { canvas, pixels: context.getImageData(0, 0, canvas.width, canvas.height) };
}

/**
 * Large lettering that is put together from cubes and gives way to the cursor, like the
 * pictures do. The real text stays in place underneath.
 */
const CubeText = ({ lines, wrap = false }: { lines: string[]; wrap?: boolean }) => {
  const textRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wallRef = useRef<CubeWall | null>(null);
  const pausedRef = useRef(false);
  const [mode, setMode] = useState<Mode>('waiting');
  const paused = useMotionPaused();

  useEffect(() => {
    pausedRef.current = paused;
    wallRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    const text = textRef.current;
    const canvas = canvasRef.current;
    if (!text || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();
    const { signal } = listeners;
    let size = '';

    const build = (present: boolean) => {
      // Hidden, or already removed while React is still cleaning up.
      if (!text.getClientRects().length) return;
      wallRef.current?.destroy();
      wallRef.current = null;
      if (reducedMotion.matches) return setMode('plain');

      const fontSize = parseFloat(getComputedStyle(text).fontSize);
      const cell = Math.max(4, Math.round(fontSize / 9));
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const box = text.getBoundingClientRect();
      // On whole pixels, so that the letters stay sharp.
      const left = Math.floor(box.left - MARGIN);
      const top = Math.floor(box.top - MARGIN);
      const columns = Math.ceil((box.width + 2 * MARGIN) / cell);
      const rows = Math.ceil((box.height + 2 * MARGIN) / cell);
      const [width, height] = [columns * cell, rows * cell];
      const painted = paintText(text, left, top, width, height, scale);
      if (!painted) return setMode('plain');

      const { pixels } = painted;
      const needs = (column: number, row: number) => {
        const x0 = Math.floor(column * cell * scale);
        const y0 = Math.floor((rows - 1 - row) * cell * scale);
        for (let y = y0; y < y0 + cell * scale && y < pixels.height; y++) {
          for (let x = x0; x < x0 + cell * scale && x < pixels.width; x++) {
            if (pixels.data[(y * pixels.width + x) * 4 + 3] > 0) return true;
          }
        }
        return false;
      };

      Object.assign(canvas.style, {
        left: `${left - box.left}px`,
        top: `${top - box.top}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      const start = MARGIN / width;
      const wall = createCubeWall(canvas, painted.canvas, {
        present,
        cell,
        reach: Math.max(34, fontSize * 0.8),
        order: (x) => Math.min(1, Math.max(0, (x - start) / (1 - 2 * start))),
        // From the right, where the gate is, and towards the viewer.
        from: [110, 0, 90],
        spread: [160, 240, 330],
        ink: [1, 0.957, 0.933],
        needs,
      });
      if (!wall) return setMode('plain');
      wallRef.current = wall;
      wall.setPaused(pausedRef.current);
      wall.setPresent(true);
      setMode('cubes');
    };

    const start = async () => {
      const style = getComputedStyle(text);
      await document.fonts?.load(`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`).catch(() => {});
      if (signal.aborted) return;
      // If the text has already shown itself, do not take it away again.
      build(getComputedStyle(text).opacity === '1');

      const observer = new ResizeObserver(() => {
        const box = text.getBoundingClientRect();
        const next = `${box.width} ${box.height}`;
        if (size && next !== size) build(true);
        size = next;
      });
      observer.observe(text);
      signal.addEventListener('abort', () => observer.disconnect());
    };
    void start();

    const track = (event: PointerEvent) => {
      if (!wallRef.current) return;
      const box = canvas.getBoundingClientRect();
      const [x, y] = [event.clientX - box.left, event.clientY - box.top];
      const near = x > MARGIN / 2 && y > MARGIN / 2 && x < box.width - MARGIN / 2 && y < box.height - MARGIN / 2;
      wallRef.current.setCursor(near ? { x, y } : null);
    };
    const release = () => wallRef.current?.setCursor(null);
    window.addEventListener('pointermove', track, { signal, passive: true });
    window.addEventListener('pointerdown', track, { signal, passive: true });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener('pointerup', (event) => event.pointerType === 'touch' && release(), { signal });
    document.documentElement.addEventListener('pointerleave', release, { signal });
    reducedMotion.addEventListener('change', () => build(true), { signal });
    canvas.addEventListener('webglcontextlost', () => setMode('plain'), { signal });

    return () => {
      listeners.abort();
      wallRef.current?.destroy();
      wallRef.current = null;
    };
  }, []);

  return (
    <Box component="span" sx={{ position: 'relative', display: 'inline-block' }}>
      <Box
        component="span"
        ref={textRef}
        style={mode === 'waiting' ? undefined : { opacity: mode === 'plain' ? 1 : 0, animation: 'none' }}
        sx={{
          display: 'block',
          whiteSpace: wrap ? 'normal' : 'nowrap',
          textWrap: wrap ? 'balance' : undefined,
          animation: `${reveal} 0.4s ease 2.5s both`,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        {lines.map((line) => (
          <Box key={line} component="span" sx={{ display: 'block' }}>
            {line}
          </Box>
        ))}
      </Box>
      <Box
        component="canvas"
        ref={canvasRef}
        sx={{ position: 'absolute', pointerEvents: 'none', visibility: mode === 'cubes' ? 'visible' : 'hidden' }}
      />
    </Box>
  );
};

export default CubeText;
