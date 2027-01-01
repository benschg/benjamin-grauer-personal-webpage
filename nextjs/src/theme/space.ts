/** The palette of the site, taken from the nebula in the showreel on the homepage. */
export const space = {
  void: '#0d0807',
  hull: '#1b1210',
  line: 'rgba(255, 176, 138, 0.28)',
  ember: '#ff8a4c',
  /** Resting buttons. Too dark for text. */
  clay: '#89665d',
  text: '#fff4ee',
  textSoft: '#d9c4ba',
} as const;

/** The cut corners of cards, pictures and buttons. */
export const chamfer = (cut: number) =>
  `polygon(${cut}px 0, 100% 0, 100% calc(100% - ${cut}px), calc(100% - ${cut}px) 100%, 0 100%, 0 ${cut}px)`;
