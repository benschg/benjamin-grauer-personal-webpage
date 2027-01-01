'use client';

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { Box, Typography } from '@mui/material';
import { Star } from '@mui/icons-material';
import { FilterBar } from '@/components/common';
import { artworkGallery, filterArtwork, getArtworkCategories, type Artwork } from '@/data/artworkData';
import { space } from '@/theme/space';
import { plainButton, toggleButton, visuallyHidden } from '../common/styles';
import CubePicture from '../home/cubes/CubePicture';
import { artworkPath, categoryIcons } from './artworks';
import Frame from './Frame';
import Lightbox from './Lightbox';

const inCategory = (category: string) =>
  category === 'All' ? artworkGallery : filterArtwork(artworkGallery, category);

const filters = ['All', ...getArtworkCategories()].map((category) => {
  const Icon = category === 'All' ? Star : categoryIcons[category as Artwork['category']];
  return { value: category, label: category, count: inCategory(category).length, icon: <Icon /> };
});

const ArtworkTile = ({ artwork, onOpen }: { artwork: Artwork; onOpen: () => void }) => {
  const ratio = artwork.width / artwork.height;
  const Icon = categoryIcons[artwork.category];
  const sizes = `(max-width: 899px) 100vw, ${Math.round(ratio * 400)}px`;

  return (
    <Box
      component="li"
      style={{ '--ratio': ratio } as CSSProperties}
      // All pictures of a row get the same height, because their widths follow their proportions.
      sx={{ flex: 'var(--ratio) 1 calc(var(--row-height) * var(--ratio))', maxWidth: '100%' }}
    >
      <Box
        component="button"
        type="button"
        onClick={onOpen}
        sx={{
          ...plainButton,
          display: 'block',
          width: '100%',
          '& .title': { transition: 'color 0.2s ease' },
          '&:hover, &:focus-visible': { '& .frame': { backgroundColor: space.ember }, '& .title': { color: space.ember } },
        }}
      >
        <Frame ratio={ratio} cut={16} featured={artwork.featured}>
          {artwork.featured ? (
            <CubePicture src={artworkPath(artwork)} alt="" sizes={sizes} />
          ) : (
            <Image src={artworkPath(artwork)} alt="" fill sizes={sizes} draggable={false} style={{ objectFit: 'cover' }} />
          )}
        </Frame>
        <Typography className="title" component="span" sx={{ display: 'block', mt: 1.25, fontWeight: 700, lineHeight: 1.35 }}>
          {artwork.title}
        </Typography>
        <Box
          component="span"
          sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.25, fontSize: '0.875rem', color: space.textSoft }}
        >
          <Icon sx={{ fontSize: '1.1em' }} />
          {artwork.category}
        </Box>
      </Box>
    </Box>
  );
};

const ArtworkGallery = () => {
  const [category, setCategory] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const artworks = inCategory(category).filter((artwork) => artwork.featured || !featuredOnly);

  return (
    <Box component="section">
      <Typography component="h2" sx={visuallyHidden}>
        Artworks
      </Typography>
      <FilterBar filters={filters} selected={category} onSelect={setCategory} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 2, mb: { xs: 4, md: 6 } }}>
        <Box
          component="button"
          type="button"
          aria-pressed={featuredOnly}
          onClick={() => setFeaturedOnly(!featuredOnly)}
          sx={toggleButton(featuredOnly)}
        >
          <Star />
          Featured Only
        </Box>
        <Typography aria-live="polite" sx={{ color: space.textSoft }}>
          {artworks.length} artwork{artworks.length !== 1 ? 's' : ''}
        </Typography>
      </Box>

      <Box
        component="ul"
        sx={{
          '--row-height': { xs: '150px', sm: '210px', md: '270px' },
          listStyle: 'none',
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: { xs: 1.5, md: 3 },
          rowGap: { xs: 3, md: 5 },
          // Fills up the last row, so that its pictures are not blown up.
          '&::after': { content: '""', flexGrow: 1000 },
        }}
      >
        {artworks.map((artwork, position) => (
          <ArtworkTile
            key={artwork.id}
            artwork={artwork}
            onOpen={() => {
              setIndex(position);
              setLightboxOpen(true);
            }}
          />
        ))}
      </Box>

      <Lightbox
        artworks={artworks}
        index={index}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onSelect={setIndex}
      />
    </Box>
  );
};

export default ArtworkGallery;
