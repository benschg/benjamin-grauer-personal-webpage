import { Brush, Category, Palette } from '@mui/icons-material';
import type { Artwork } from '@/data/artworkData';

export const categoryIcons: Record<Artwork['category'], typeof Brush> = {
  Painting: Palette,
  'Digital Art': Brush,
  Crafts: Category,
  'Mixed Media': Brush,
  Abstract: Palette,
};

export const artworkPath = ({ filename }: Artwork) => `/portfolio/arts-and-crafts/${filename}`;
