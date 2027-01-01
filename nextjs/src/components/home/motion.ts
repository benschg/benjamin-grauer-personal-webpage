import { useSyncExternalStore } from 'react';

// Whether visitors have paused the animations. Shared by everything that moves on the page.
let paused = false;
const listeners = new Set<() => void>();

export function setMotionPaused(next: boolean) {
  paused = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const isMotionPaused = () => paused;

export function useMotionPaused() {
  return useSyncExternalStore(
    subscribe,
    () => paused,
    () => false
  );
}
