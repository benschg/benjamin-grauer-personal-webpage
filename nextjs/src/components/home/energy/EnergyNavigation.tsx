'use client';

import { Box } from '@mui/material';
import Link from 'next/link';
import type { NavItem } from '../../navigation/NavItem';
import EnergyFace from './EnergyFace';
import { useEnergyLink } from './useEnergyLink';

const EnergyNavigationLink = ({ item }: { item: NavItem }) => {
  const { faceRef, handlers } = useEnergyLink(item.href);
  return (
    <Link
      href={item.href}
      {...handlers}
      onPointerEnter={() => faceRef.current?.excite()}
      onFocus={() => faceRef.current?.excite()}
      style={{ outline: 'none' }}
    >
      <EnergyFace ref={faceRef} quiet>
        {item.text}
      </EnergyFace>
    </Link>
  );
};

/** The navigation of the homepage. */
const EnergyNavigation = ({ items }: { items: NavItem[] }) => (
  <Box sx={{ display: 'flex', gap: 2 }}>
    {items.map((item) => (
      <EnergyNavigationLink key={item.href} item={item} />
    ))}
  </Box>
);

export default EnergyNavigation;
