import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Avatar,
  Box,
} from '@mui/material';
import { avatarMap } from '@/utils/avatarMapping';

export interface AvatarSelectionDialogProps {
  open: boolean;
  currentAvatar: string;
  onClose: (newAvatar?: string) => void;
  loading?: boolean; // Add loading prop
}

export const AvatarSelectionDialog: React.FC<AvatarSelectionDialogProps> = ({
  open,
  currentAvatar,
  onClose,
  loading = false, // Default to false
}) => {
  const [selectedAvatar, setSelectedAvatar] = useState(currentAvatar);

  // Reset selection when dialog opens
  useEffect(() => {
    if (open) {
      setSelectedAvatar(currentAvatar);
    }
  }, [open, currentAvatar]);

  const handleCancel = () => {
    onClose(); // Pass nothing to indicate cancel
  };

  const handleSave = () => {
    onClose(selectedAvatar); // Pass the chosen URL
  };

  return (
    <Dialog open={open} onClose={handleCancel} maxWidth="xs" fullWidth>
      <DialogTitle>Choose an Avatar</DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2} justifyContent="center">
          {Object.entries(avatarMap).map(([filename, url]) => (
            <Grid key={filename}>
              <Box
                onClick={() => setSelectedAvatar(filename)}
                sx={{
                  cursor: 'pointer',
                  borderRadius: '50%',
                  padding: 0.5,
                  // Blue border if selected, transparent if not
                  border: (theme) =>
                    selectedAvatar === filename
                      ? `3px solid ${theme.palette.primary.main}`
                      : '3px solid transparent',
                  transition: 'all 0.2s',
                  '&:hover': {
                    backgroundColor: (theme) => theme.palette.action.hover,
                  },
                }}
              >
                <Avatar src={url} sx={{ width: 60, height: 60 }} />
              </Box>
            </Grid>
          ))}
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleCancel} color="inherit" disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSave} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
