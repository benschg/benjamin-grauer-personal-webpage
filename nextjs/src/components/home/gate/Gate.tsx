'use client';

import { useEffect, useRef } from 'react';
import { Box, IconButton } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { space } from '../colors';
import { setMotionPaused, useMotionPaused } from '../motion';
import { createGateScene, type GateScene } from './createGateScene';
import { REEL_SRC } from './reel';

/** Decorative background of the hero. Fills its positioned parent. */
const Gate = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sceneRef = useRef<GateScene | null>(null);
  const visibleRef = useRef(true);
  const pausedRef = useRef(false);
  const paused = useMotionPaused();

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observers: { disconnect: () => void }[] = [];

    const stop = () => {
      observers.forEach((observer) => observer.disconnect());
      observers = [];
      sceneRef.current?.destroy();
      sceneRef.current = null;
    };

    const start = () => {
      stop();
      const scene = createGateScene(canvas, video, { still: reducedMotion.matches });
      if (!scene) return;
      sceneRef.current = scene;
      if (pausedRef.current) scene.finishArrival();

      const resizeObserver = new ResizeObserver(() => scene.resize());
      resizeObserver.observe(canvas);
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        visibleRef.current = entry.isIntersecting;
        scene.setRunning(entry.isIntersecting && !pausedRef.current);
      });
      visibilityObserver.observe(canvas);
      observers = [resizeObserver, visibilityObserver];
    };

    start();
    reducedMotion.addEventListener('change', start);
    return () => {
      reducedMotion.removeEventListener('change', start);
      stop();
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    sceneRef.current?.setRunning(visibleRef.current && !paused);
    if (paused) sceneRef.current?.finishArrival();
  }, [paused]);

  return (
    <>
      <Box
        component="video"
        ref={videoRef}
        src={REEL_SRC}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        sx={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
      />
      <Box
        component="canvas"
        ref={canvasRef}
        aria-hidden
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
      <IconButton
        onClick={() => setMotionPaused(!paused)}
        aria-label={paused ? 'Play animations' : 'Pause animations'}
        sx={{
          position: 'absolute',
          right: { xs: 8, md: 24 },
          bottom: { xs: 8, md: 24 },
          zIndex: 2,
          width: 44,
          height: 44,
          borderRadius: 0,
          clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
          color: space.textSoft,
          transition: 'color 0.2s ease, background-color 0.2s ease, transform 0.15s ease',
          '&:hover, &:focus-visible': { color: space.void, backgroundColor: space.ember },
          '&:active': { transform: 'scale(0.9)', backgroundColor: '#ffd9c2' },
          '@media (prefers-reduced-motion: reduce)': { display: 'none' },
        }}
      >
        {paused ? <PlayArrowIcon /> : <PauseIcon />}
      </IconButton>
    </>
  );
};

export default Gate;
