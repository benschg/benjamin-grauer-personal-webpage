/** How the milestones of the career are shown. Everything not listed here gets a single line. */
export interface Station {
  /** What it was about, in one sentence. */
  lead: string;
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    /** An object without a background, a photo, or a dark logo on white. */
    kind: 'object' | 'photo' | 'logo';
    /** Widest it is shown, in pixels. */
    maxWidth: number;
    flies?: boolean;
  };
}

/** By the id of the timeline event. */
export const stations: Record<string, Station> = {
  '2026-lakera-red-team': {
    lead: 'We attack AI systems, so that their owners find the holes first.',
    image: {
      src: '/working-life/lakera-a-checkpoint-company.webp',
      alt: 'Lakera, a Check Point company',
      width: 3000,
      height: 1000,
      kind: 'logo',
      maxWidth: 460,
    },
  },
  '2023-verity': {
    lead: 'Drones that fly through warehouses, and one web app where there used to be 30 command line tools.',
    image: {
      src: '/working-life/verity-drone.png',
      alt: 'Black Verity drone with four caged rotors',
      width: 1920,
      height: 1080,
      kind: 'object',
      maxWidth: 640,
      flies: true,
    },
  },
  '2021-9tlabs': {
    lead: 'Carbon fiber parts from a 3D printer, and the software to design and produce them.',
    image: {
      src: '/working-life/9tlabs-products.png',
      alt: '9T Labs Red Series: a 3D printer and a press for carbon fiber parts',
      width: 1269,
      height: 1075,
      kind: 'object',
      maxWidth: 480,
    },
  },
  '2017-head-data': {
    lead: 'Surgical simulators all over the world, connected to one cloud.',
    image: {
      src: '/working-life/VirtaMed-Connect-Icon_medium1024.webp',
      alt: 'VirtaMed Connect logo',
      width: 615,
      height: 477,
      kind: 'object',
      maxWidth: 260,
    },
  },
  '2016-father': {
    lead: 'The one role I will never hand over.',
    image: {
      src: '/working-life/ben-and-arthur.webp',
      alt: 'Benjamin leaning on a car, with his son sitting on its roof',
      width: 1920,
      height: 2560,
      kind: 'photo',
      maxWidth: 340,
    },
  },
  '2011-eng-manager': {
    lead: 'From writing the software to building the teams that write it.',
  },
  '2008-software-eng': {
    lead: 'Simulators on which surgeons practice before it counts.',
    image: {
      src: '/portfolio/projects/virtamed-simulator.webp',
      alt: 'Four VirtaMed surgical simulators with screens and anatomical models',
      width: 1920,
      height: 1200,
      kind: 'object',
      maxWidth: 620,
    },
  },
  '2004-orxonox': {
    lead: 'A space shooter that began as a student project and grew to more than 30 contributors.',
    image: {
      src: '/working-life/orxonoxfighter-inside-small.jpg',
      alt: 'Two spaceships fighting in front of a planet, from the game Orxonox',
      width: 600,
      height: 202,
      kind: 'photo',
      maxWidth: 560,
    },
  },
};
