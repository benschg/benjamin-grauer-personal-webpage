'use client';

import { Box, Link } from '@mui/material';
import { space } from '@/theme/space';
import type { SocialLink } from './SocialLink';

interface SocialLinksGroupProps {
  links: SocialLink[];
  showText?: boolean;
}

const SocialLinksGroup = ({ links, showText = true }: SocialLinksGroupProps) => {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2.5, rowGap: 1.5 }}>
      {links.map((link, index) => {
        const IconComponent = link.icon;
        return (
          <Link
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              '&:hover': { color: space.ember },
              transition: 'color 0.2s ease',
            }}
          >
            <IconComponent sx={{ fontSize: '1.2rem' }} />
            {showText && <span style={{ fontSize: '0.9rem' }}>{link.name}</span>}
          </Link>
        );
      })}
    </Box>
  );
};

export default SocialLinksGroup;
