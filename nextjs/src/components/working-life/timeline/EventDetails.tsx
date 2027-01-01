import { Box, Typography } from '@mui/material';
import { space } from '../../home/colors';
import type { TimelineEvent } from '../content';

/** Everything about an event that is only shown on demand. */
const EventDetails = ({ event }: { event: TimelineEvent }) => (
  <Box sx={{ maxWidth: '68ch' }}>
    <Typography sx={{ color: space.textSoft, lineHeight: 1.65 }}>{event.description}</Typography>
    {!!event.achievements?.length && (
      <Box component="ul" aria-label="Achievements" sx={{ listStyle: 'none', mt: 2 }}>
        {event.achievements.map((achievement) => (
          <Typography
            key={achievement}
            component="li"
            sx={{
              position: 'relative',
              pl: 2.5,
              py: 0.4,
              lineHeight: 1.5,
              color: space.text,
              '&::before': {
                content: '""',
                position: 'absolute',
                left: 0,
                top: '0.8em',
                width: 7,
                height: 7,
                backgroundColor: space.ember,
              },
            }}
          >
            {achievement}
          </Typography>
        ))}
      </Box>
    )}
    {!!event.skills?.length && (
      <Typography variant="body2" sx={{ mt: 2, color: space.textSoft }}>
        <Box component="span" sx={{ color: space.text, fontWeight: 700 }}>
          Skills:
        </Box>{' '}
        {event.skills.join(', ')}
      </Typography>
    )}
  </Box>
);

export default EventDetails;
