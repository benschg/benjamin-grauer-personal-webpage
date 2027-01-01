import { Box } from '@mui/material';
import { Archive, CheckCircle, Schedule } from '@mui/icons-material';
import type { Project } from '@/data/portfolioData';
import { space } from '@/theme/space';

const icons = {
  Completed: CheckCircle,
  'In Progress': Schedule,
  Archived: Archive,
};

const ProjectStatus = ({ status }: { status: Project['status'] }) => {
  const Icon = icons[status];
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <Icon sx={{ fontSize: '1.1em', color: status === 'In Progress' ? space.ember : 'inherit' }} />
      {status}
    </Box>
  );
};

export default ProjectStatus;
