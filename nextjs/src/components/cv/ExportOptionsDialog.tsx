'use client';

import {
  Button,
  Box,
  Typography,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  useMediaQuery,
  useTheme,
  Backdrop,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import ExportOptionsContent from './ExportOptionsContent';
import { space } from '@/theme/space';

interface ExportOptionsDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDownloading?: boolean;
  headerHeight?: number;
}

export const EXPORT_PANEL_WIDTH = 380;

const ExportOptionsDialog = ({ open, onClose, onConfirm, isDownloading, headerHeight = 0 }: ExportOptionsDialogProps) => {
  const muiTheme = useTheme();
  const isDesktop = useMediaQuery(muiTheme.breakpoints.up('md'));

  // Fullscreen loading overlay
  const loadingOverlay = (
    <Backdrop
      open={!!isDownloading}
      sx={{
        zIndex: 99999,
        bgcolor: 'rgba(0, 0, 0, 0.85)',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      <CircularProgress
        size={60}
        thickness={4}
        sx={{ color: 'primary.main' }}
      />
      <Typography
        variant="h6"
        sx={{
          color: 'text.primary',
          fontFamily: 'Orbitron',
          letterSpacing: '0.1em',
        }}
      >
        Generating PDF...
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: 'text.secondary' }}
      >
        This may take a few seconds
      </Typography>
    </Backdrop>
  );

  // Desktop: Side panel that slides in from right, positioned below header
  if (isDesktop) {
    return (
      <>
        {loadingOverlay}
        <Box
        sx={{
          position: 'fixed',
          top: headerHeight,
          right: 0,
          height: `calc(100vh - ${headerHeight}px)`,
          width: EXPORT_PANEL_WIDTH,
          bgcolor: 'background.paper',
          color: 'text.primary',
          zIndex: 99, // Below the header (100)
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 20px rgba(0, 0, 0, 0.3)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease-in-out',
        }}
        className="cv-no-print"
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderBottom: `1px solid ${space.line}`,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontFamily: 'Orbitron', letterSpacing: '0.05em', fontSize: '1rem' }}
          >
            Export PDF
          </Typography>
          <IconButton onClick={onClose} sx={{ color: 'text.secondary' }} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 2, pr: 3 }}>
          <ExportOptionsContent showDescription={false} />
        </Box>

        {/* Footer */}
        <Box
          sx={{
            p: 2,
            pr: 3,
            borderTop: `1px solid ${space.line}`,
            display: 'flex',
            gap: 1,
          }}
        >
          <Button
            onClick={onClose}
            fullWidth
            sx={{ color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            variant="contained"
            fullWidth
            startIcon={isDownloading ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
            disabled={isDownloading}
          >
            {isDownloading ? 'Generating...' : 'Download'}
          </Button>
        </Box>
      </Box>
      </>
    );
  }

  // Mobile: Dialog
  return (
    <>
      {loadingOverlay}
      <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      sx={{
        zIndex: 10000,
      }}
    >
      <DialogTitle sx={{ fontFamily: 'Orbitron', letterSpacing: '0.05em' }}>
        Export CV as PDF
      </DialogTitle>
      <DialogContent>
        <ExportOptionsContent />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          sx={{ color: 'text.secondary' }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          startIcon={isDownloading ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
          disabled={isDownloading}
        >
          {isDownloading ? 'Generating...' : 'Download PDF'}
        </Button>
      </DialogActions>
    </Dialog>
    </>
  );
};

export default ExportOptionsDialog;
