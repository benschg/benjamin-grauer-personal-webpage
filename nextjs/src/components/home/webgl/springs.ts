interface SpringOptions {
  /** How strongly a cube is pulled back to its place. */
  stiffness: number;
  /** How quickly it stops swinging. */
  damping: number;
  /** How quickly it cools down, per second. */
  cooling: number;
}

export interface Springs {
  /** Per cube: offset x, y, z from its place, and heat from 0 to 1. Ready for upload. */
  readonly state: Float32Array;
  push: (index: number, x: number, y: number, z: number) => void;
  heat: (index: number, amount: number) => void;
  /** Advances the simulation. Returns false once everything has come to rest. */
  step: (dt: number) => boolean;
  reset: () => void;
}

/** Cubes on springs: they can be pushed out of place and swing back. */
export function createSprings(count: number, { stiffness, damping, cooling }: SpringOptions): Springs {
  const state = new Float32Array(count * 4);
  const velocity = new Float32Array(count * 3);

  return {
    state,
    push(index, x, y, z) {
      velocity[index * 3] += x;
      velocity[index * 3 + 1] += y;
      velocity[index * 3 + 2] += z;
    },
    heat(index, amount) {
      const i = index * 4 + 3;
      if (amount > state[i]) state[i] = Math.min(1, amount);
    },
    step(dt) {
      const drag = Math.exp(-damping * dt);
      const cool = Math.exp(-cooling * dt);
      let moving = false;
      for (let i = 0; i < count; i++) {
        for (let axis = 0; axis < 3; axis++) {
          const s = i * 4 + axis;
          const v = i * 3 + axis;
          velocity[v] = (velocity[v] - state[s] * stiffness * dt) * drag;
          state[s] += velocity[v] * dt;
          if (Math.abs(state[s]) > 1e-3 || Math.abs(velocity[v]) > 1e-3) moving = true;
        }
        const h = i * 4 + 3;
        state[h] = state[h] > 0.004 ? state[h] * cool : 0;
        if (state[h] > 0) moving = true;
      }
      return moving;
    },
    reset() {
      state.fill(0);
      velocity.fill(0);
    },
  };
}
