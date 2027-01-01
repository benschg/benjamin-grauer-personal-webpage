'use client';

import Image from 'next/image';
import { Box, Dialog, IconButton, Typography } from '@mui/material';
import { Close, NavigateBefore, NavigateNext } from '@mui/icons-material';
import { Facts } from '@/components/common';
import type { Artwork } from '@/data/artworkData';
import { chamfer, space } from '@/theme/space';
import { artworkPath, categoryIcons } from './artworks';

const control = {
  width: 48,
  height: 48,
  color: space.text,
  backgroundColor: space.hull,
  borderRadius: 0,
  clipPath: chamfer(10),
  '&:hover, &.Mui-focusVisible': { backgroundColor: space.ember, color: space.void },
} as const;

interface LightboxProps {
  artworks: Artwork[];
  index: number;
  open: boolean;
  onClose: () => void;
  onSelect: (index: number) => void;
}

/** Shows one artwork on the whole screen, with everything there is to know about it. */
const Lightbox = ({ artworks, index, open, onClose, onSelect }: LightboxProps) => {
  const artwork = artworks[index];
  if (!artwork) return null;

  const several = artworks.length > 1;
  const step = (by: number) => onSelect((index + by + artworks.length) % artworks.length);
  const Icon = categoryIcons[artwork.category];
  const facts = [
    {
      label: 'Category',
      value: (
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
          <Icon sx={{ fontSize: '1.1em', color: space.ember }} />
          {artwork.category}
        </Box>
      ),
    },
    { label: 'Medium', value: artwork.medium },
    { label: 'Year', value: artwork.year },
  ].filter((fact) => fact.value);

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      aria-labelledby="lightbox-title"
      onKeyDown={(event) => {
        if (!several) return;
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
      }}
      slotProps={{ paper: { sx: { border: 0, clipPath: 'none', backgroundColor: space.void } } }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 340px' },
          gridTemplateRows: { xs: 'minmax(40dvh, 1fr) auto', md: 'minmax(0, 1fr)' },
          height: '100%',
        }}
      >
        <Box sx={{ position: 'relative', m: { xs: 0, md: 4 }, mt: { xs: 8, md: 4 } }}>
          <Image
            key={artwork.id}
            src={artworkPath(artwork)}
            alt={artwork.title}
            fill
            loading="eager"
            sizes="(max-width: 899px) 100vw, 75vw"
            style={{ objectFit: 'contain' }}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            p: { xs: 2, md: 4 },
            pl: { md: 0 },
          }}
        >
          <Box aria-live="polite">
            <Typography
              id="lightbox-title"
              variant="h2"
              sx={{ fontSize: { xs: '1.4rem', md: '1.9rem' }, lineHeight: 1.2, letterSpacing: '0.02em' }}
            >
              {artwork.title}
            </Typography>
            {artwork.description && (
              <Typography sx={{ mt: 1.25, lineHeight: 1.6, color: space.textSoft }}>{artwork.description}</Typography>
            )}
            <Box sx={{ mt: { xs: 2, md: 3 } }}>
              <Facts facts={facts} />
            </Box>
          </Box>
          {several && (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: { xs: 2, md: 3 } }}>
              <IconButton aria-label="Previous artwork" onClick={() => step(-1)} sx={control}>
                <NavigateBefore />
              </IconButton>
              <Typography sx={{ fontWeight: 700 }}>
                {index + 1} / {artworks.length}
              </Typography>
              <IconButton aria-label="Next artwork" onClick={() => step(1)} sx={control}>
                <NavigateNext />
              </IconButton>
            </Box>
          )}
        </Box>
      </Box>
      <IconButton
        aria-label="Close"
        onClick={onClose}
        sx={{ ...control, position: 'absolute', top: { xs: 8, md: 32 }, right: { xs: 16, md: 32 } }}
      >
        <Close />
      </IconButton>
    </Dialog>
  );
};

export default Lightbox;
