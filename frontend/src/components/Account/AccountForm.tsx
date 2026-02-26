import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  CircularProgress,
  Avatar,
  TextField,
  Stack,
  Alert,
  IconButton, // Added
  Badge, // Added
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit'; // Added
import { User } from '@/contexts/AuthContext';
import {
  validateUsername,
  validatePassword,
  validatePasswordMatch,
} from '@/utils/validation';
import { AvatarSelectionDialog } from './AvatarSelectionDialog.tsx'; // 1. Import the Dialog
import { avatarMap } from '@/utils/avatarMapping';

export interface EditFormProps {
  user: User | null;
  isLoading: boolean;
  onUpdateProfile?: (data: {
    username: string;
    oldPassword: string;
    newPassword?: string;
    passwordConfirm?: string;
  }) => Promise<void>;
  // 2. Add prop for updating avatar
  onUpdateAvatar?: (newAvatarUrl: string) => Promise<void>;
  error?: string | null; // Add error prop for avatar updates
}

export const EditForm: React.FC<EditFormProps> = ({
  user,
  isLoading,
  onUpdateProfile,
  onUpdateAvatar,
  error,
}) => {
  // --- STATE MANAGEMENT ---
  const [isEditing, setIsEditing] = useState(false);
  // 3. New State for Dialog
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);

  // Form State
  const [username, setUsername] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  // Error State
  const [errors, setErrors] = useState<{
    username?: string;
    newPassword?: string;
    form?: string;
  }>({});

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setNewPassword('');
      setPasswordConfirm('');
      setErrors({});
    }
  }, [user, isEditing]);

  // --- HANDLERS ---
  const handleEditClick = () => {
    setIsEditing(true);
  };
  const handleCancelClick = () => {
    setIsEditing(false);
  };

  // 4. Handle Dialog Close / Save
  const handleAvatarDialogClose = async (newAvatar?: string) => {
    setAvatarDialogOpen(false);

    // If newAvatar is undefined, the user clicked Cancel.
    // Also check if the avatar actually changed to avoid unnecessary API calls.
    if (newAvatar && newAvatar !== user?.defaultAvatar && onUpdateAvatar) {
      try {
        await onUpdateAvatar(newAvatar);
      } catch (err) {
        console.error('Failed to update avatar', err);
        // You could set a form error here if you want:
        // setErrors({ ...errors, form: 'Failed to update avatar.' });
      }
    }
  };

  const handleSaveClick = async () => {
    // ... (Existing validation logic remains unchanged) ...
    const newErrors: typeof errors = {};
    let isValid = true;

    const usernameError = validateUsername(username);
    if (usernameError) {
      newErrors.username = usernameError;
      isValid = false;
    }

    if (newPassword) {
      const passwordError = validatePassword(newPassword);
      if (passwordError) {
        newErrors.newPassword = passwordError;
        isValid = false;
      }

      const matchError = validatePasswordMatch(newPassword, passwordConfirm);
      if (matchError) {
        newErrors.newPassword = matchError;
        isValid = false;
      }
    }

    setErrors(newErrors);

    if (isValid && onUpdateProfile) {
      try {
        await onUpdateProfile({
          username,
          oldPassword: oldPassword,
          newPassword: newPassword || undefined,
          passwordConfirm: passwordConfirm || undefined,
        });
        setIsEditing(false);
      } catch (err) {
        setErrors({
          ...newErrors,
          form: 'Failed to update profile. Please try again.',
        });
      }
    }
  };

  const getAvatarSrc = () => {
    if (!user?.defaultAvatar) return undefined;

    // Only return the URL if the key exists in our map
    return avatarMap[user.defaultAvatar];
  };

  if (isLoading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  if (!user) return null;

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          align="center"
          gutterBottom
          sx={{ mb: 4, fontWeight: 'bold' }}
        >
          Account Settings
        </Typography>

        {/* 5. Render the Dialog (Hidden by default) */}
        <AvatarSelectionDialog
          open={avatarDialogOpen}
          currentAvatar={user.defaultAvatar || ''}
          onClose={handleAvatarDialogClose}
          loading={isLoading} // Pass loading state
        />

        <Grid container spacing={4}>
          {/* LEFT COLUMN: Profile Display */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                p: 2,
                borderRadius: 2,
                bgcolor: (theme) =>
                  theme.palette.mode === 'light' ? 'grey.50' : 'grey.900',
                border: (theme) =>
                  theme.palette.mode === 'dark' ? '1px solid #333' : 'none',
              }}
            >
              {/* 6. Updated Avatar Button */}
              <IconButton
                onClick={() => setAvatarDialogOpen(true)}
                disabled={isLoading} // Disable when loading
                sx={{
                  p: 0,
                  mb: 2,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: isLoading ? 'none' : 'scale(1.05)' }, // No hover effect when loading
                }}
              >
                <Badge
                  overlap="circular"
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  badgeContent={
                    isLoading ? ( // Show spinner when loading
                      <CircularProgress size={18} sx={{ color: 'white' }} />
                    ) : (
                      <Box
                        sx={{
                          bgcolor: 'primary.main',
                          color: 'white',
                          borderRadius: '50%',
                          width: 32,
                          height: 32,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid white',
                          boxShadow: 2,
                        }}
                      >
                        <EditIcon sx={{ fontSize: 18 }} />
                      </Box>
                    )
                  }
                >
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      fontSize: '2rem',
                      bgcolor: 'primary.main',
                    }}
                    src={getAvatarSrc()}
                  >
                    {user.username?.charAt(0).toUpperCase()}
                  </Avatar>
                </Badge>
              </IconButton>

              <Typography variant="h6" fontWeight="bold">
                {user.username}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {user.email}
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mt: 1, width: '100%' }}>
                  {error}
                </Alert>
              )}
            </Box>
          </Grid>

          {/* RIGHT COLUMN: Edit Forms & Actions (Remains mostly unchanged) */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Box component="section" sx={{ mb: 4 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: 1,
                  borderColor: 'divider',
                  pb: 1,
                  mb: 2,
                }}
              >
                <Typography variant="h6">
                  {isEditing ? 'Preview Information' : 'Personal Information'}
                </Typography>
              </Box>

              {errors.form && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {errors.form}
                </Alert>
              )}

              <Stack spacing={3}>
                {/* ... (Rest of your fields: Username, Password, Buttons) ... */}
                {/* I've kept the rest of your layout logic exactly as it was */}
                <Box>
                  {isEditing ? (
                    <TextField
                      label="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      error={!!errors.username}
                      helperText={errors.username}
                      fullWidth
                      size="small"
                      sx={{
                        bgcolor: (theme) =>
                          theme.palette.mode === 'light'
                            ? 'transparent'
                            : 'grey.800',
                        '& .MuiInputLabel-root': {
                          color: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'text.primary'
                              : 'inherit',
                        },
                      }}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Username
                      </Typography>
                      <Typography variant="body1">{user.username}</Typography>
                    </Box>
                  )}
                </Box>

                {isEditing && (
                  <>
                    <TextField
                      label="Old Password"
                      type="password"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      fullWidth
                      size="small"
                      sx={{
                        bgcolor: (theme) =>
                          theme.palette.mode === 'light'
                            ? 'transparent'
                            : 'grey.800',
                        '& .MuiInputLabel-root': {
                          color: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'text.primary'
                              : 'inherit',
                        },
                      }}
                    />
                    <TextField
                      label="New Password (Optional)"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      error={!!errors.newPassword}
                      helperText={
                        errors.newPassword ||
                        'Leave blank to keep current password'
                      }
                      fullWidth
                      size="small"
                      sx={{
                        bgcolor: (theme) =>
                          theme.palette.mode === 'light'
                            ? 'transparent'
                            : 'grey.800',
                        '& .MuiInputLabel-root': {
                          color: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'text.primary'
                              : 'inherit',
                        },
                      }}
                    />
                    <TextField
                      label="Confirm New Password"
                      type="password"
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                      disabled={!newPassword}
                      fullWidth
                      size="small"
                      sx={{
                        bgcolor: (theme) =>
                          theme.palette.mode === 'light'
                            ? 'transparent'
                            : 'grey.800',
                        '& .MuiInputLabel-root': {
                          color: (theme) =>
                            theme.palette.mode === 'dark'
                              ? 'text.primary'
                              : 'inherit',
                        },
                      }}
                    />
                  </>
                )}

                <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                  {isEditing ? (
                    <>
                      <Button variant="contained" onClick={handleSaveClick}>
                        Save Changes
                      </Button>
                      <Button
                        variant="outlined"
                        color="secondary"
                        onClick={handleCancelClick}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button variant="outlined" onClick={handleEditClick}>
                      Change Personal Information
                    </Button>
                  )}
                </Box>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};
