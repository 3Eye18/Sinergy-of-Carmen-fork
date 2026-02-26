import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';

/**
 * HeaderContainer - Container component for header
 *
 * Responsibilities:
 * - Connect to AuthContext for auth state
 * - Handle logout logic and navigation
 * - Pass data and callbacks to Header presentational component
 */

export interface HeaderContainerProps {
  /** Logo element to display */
  logo?: React.ReactNode;
  /** Title text to display */
  title?: string;
  /** Whether the menu is currently open */
  menuOpen: boolean;
  /** Callback when menu toggle is clicked */
  onToggleMenu: (open: boolean) => void;
}

export const HeaderContainer: React.FC<HeaderContainerProps> = ({
  logo,
  title,
  menuOpen,
  onToggleMenu,
}) => {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  /**
   * Handle logout action
   * - Call logout from auth context
   * - Navigate to home page
   */
  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  return (
    <Header
      logo={logo}
      title={title}
      menuOpen={menuOpen}
      onToggleMenu={onToggleMenu}
      isAuthenticated={isAuthenticated}
      user={user}
      onLogout={handleLogout}
    />
  );
};

export default HeaderContainer;
