/**
 * The parts of the showreel that the gate opens onto, in seconds.
 *
 * Only the 3D renders and the reef footage are used: the rest of the reel shows
 * family and other people, who should not be put on display in the gate.
 * The end of the reel runs seamlessly into its beginning, so `loop` on the
 * video element covers that jump and only the listed ends need a hop.
 */
export const REEL_SRC = '/Benjamin.Grauer.3D.Show_6.mp4';

export interface ReelSegment {
  start: number;
  end: number;
}

export const REEL_SEGMENTS: readonly ReelSegment[] = [
  { start: 0, end: 20.2 }, // nebula ring, tunnel, cuttlefish
  { start: 43, end: 51 }, // turtle on the reef
  { start: 63.6, end: Infinity }, // blue tunnel, back into the nebula
];

/** How long before a cut the gate starts to flare, so the flare hides the seek. */
export const HOP_LEAD = 0.45;

/** Where to seek to if `time` is outside (or about to leave) the allowed parts, else null. */
export function nextHop(time: number, lead = 0): number | null {
  for (const { start, end } of REEL_SEGMENTS) {
    if (time < start - 0.1) return start;
    if (time < end - lead) return null;
  }
  return REEL_SEGMENTS[0].start;
}
