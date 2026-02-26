import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { EditForm } from '@/components/Account/AccountForm'; // Adjust path if needed

export const AccountContainer: React.FC = () => {
  const { user, logout, updateAvatar, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Local state for avatar update errors and loading
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  const handleUpdateProfile = useCallback(async (updatedData: any) => {
    // Implement profile update logic here
  }, []);

  const handleUpdateAvatar = useCallback(
    async (newAvatar: string) => {
      setAvatarError(null); // Clear previous errors
      setAvatarLoading(true); // Start loading
      try {
        await updateAvatar(newAvatar);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to update avatar';
        setAvatarError(errorMessage);
        console.error('Avatar update failed:', error);
      } finally {
        setAvatarLoading(false); // Stop loading
      }
    },
    [updateAvatar]
  );

  return (
    <EditForm
      user={user}
      isLoading={avatarLoading || authLoading}
      onUpdateProfile={handleUpdateProfile}
      onUpdateAvatar={handleUpdateAvatar}
      error={avatarError}
    />
  );
};

export default AccountContainer;
