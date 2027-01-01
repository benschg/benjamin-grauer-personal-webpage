import { Box, Typography } from '@mui/material';
import { PlayArrow } from '@mui/icons-material';
import { ExternalEnergyLink, SideSection } from '@/components/common';
import { fetchVideos } from '@/lib/youtube';
import { space } from '@/theme/space';
import Frame from './Frame';

/** YouTube playlist with the 3D animations */
const PLAYLIST_ID = 'PLQfp_fHFd7QuM3X2Ve3cI3Qwaee3NmlmE';
const CHANNEL_URL = 'https://www.youtube.com/@benschg';

const ChannelVideos = async () => {
  const videos = await fetchVideos(PLAYLIST_ID);

  return (
    <SideSection title="Videos from Channel">
      {videos ? (
        <Box
          component="ul"
          sx={{
            listStyle: 'none',
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
            columnGap: { xs: 2, md: 3 },
            rowGap: { xs: 3, md: 4 },
            mb: 4,
          }}
        >
          {videos.map(({ id, title }) => (
            <li key={id}>
              <Box
                component="a"
                href={`https://www.youtube.com/watch?v=${id}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: 'block',
                  outline: 'none',
                  '&:hover, &:focus-visible': {
                    '& .frame': { backgroundColor: space.ember },
                    '& .play': { backgroundColor: space.ember, color: space.void },
                    '& .title': { color: space.ember },
                  },
                }}
              >
                <Frame ratio="16 / 9" cut={14}>
                  {/* The pictures are 4:3 with black bars, which this cuts off. */}
                  <Box
                    component="img"
                    src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <Box
                    className="play"
                    sx={{
                      position: 'absolute',
                      left: 0,
                      bottom: 0,
                      display: 'grid',
                      placeItems: 'center',
                      width: 40,
                      height: 40,
                      backgroundColor: space.hull,
                      transition: 'background-color 0.2s ease, color 0.2s ease',
                    }}
                  >
                    <PlayArrow />
                  </Box>
                </Frame>
                <Typography className="title" sx={{ mt: 1.25, fontWeight: 700, lineHeight: 1.4, transition: 'color 0.2s ease' }}>
                  {title}
                </Typography>
              </Box>
            </li>
          ))}
        </Box>
      ) : (
        <Typography sx={{ mb: 3, color: space.textSoft }}>Failed to load videos</Typography>
      )}
      <ExternalEnergyLink href={CHANNEL_URL}>View Channel</ExternalEnergyLink>
    </SideSection>
  );
};

export default ChannelVideos;
