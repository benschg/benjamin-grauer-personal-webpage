'use client';

import { useRef } from 'react';
import Link from 'next/link';
import EnergyFace, { type EnergyFaceHandle } from '../home/energy/EnergyFace';
import { useEnergyLink } from '../home/energy/useEnergyLink';

interface EnergyLinkProps {
  href: string;
  children: string;
}

/** The button from the homepage, as a link to another page of this site. */
export const EnergyLink = ({ href, children }: EnergyLinkProps) => {
  const { faceRef, handlers } = useEnergyLink(href);
  return (
    <Link
      href={href}
      draggable={false}
      {...handlers}
      onPointerEnter={() => faceRef.current?.excite()}
      onFocus={() => faceRef.current?.excite()}
      style={{ display: 'inline-block', outline: 'none' }}
    >
      <EnergyFace ref={faceRef}>{children}</EnergyFace>
    </Link>
  );
};

/** The same button for links that leave this site. */
export const ExternalEnergyLink = ({ href, children }: EnergyLinkProps) => {
  const faceRef = useRef<EnergyFaceHandle>(null);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      onPointerEnter={() => faceRef.current?.excite()}
      onFocus={() => faceRef.current?.excite()}
      onPointerDown={(event) => event.button === 0 && faceRef.current?.press({ x: event.clientX, y: event.clientY })}
      style={{ display: 'inline-block', outline: 'none' }}
    >
      <EnergyFace ref={faceRef}>{children}</EnergyFace>
    </a>
  );
};
