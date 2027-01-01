'use client';

import { ReactNode } from 'react';
import { WormholeProvider } from '../home/wormhole/WormholeProvider';
import CookieConsentBanner from './CookieConsentBanner';

interface ClientProvidersProps {
  children: ReactNode;
}

export default function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <>
      <WormholeProvider>{children}</WormholeProvider>
      <CookieConsentBanner />
    </>
  );
}
