import * as React from 'react';
import { styled, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiAppBar from '@mui/material/AppBar';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/Menu';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Link } from 'react-router';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { useTranslation } from '@/hooks';
import type { User } from '@/contexts/AuthContext';
import {
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Popover,
} from '@mui/material';
import { avatarMap } from '@/utils/avatarMapping';

/**
 * Header - Presentational component for application header
 *
 * This component is responsible for:
 * - Rendering the header UI (logo, menu, auth buttons)
 * - Handling menu toggle via callback
 * - Displaying auth state (login/logout buttons)
 *
 * It does NOT:
 * - Call any context hooks (useAuth)
 * - Handle navigation logic (useNavigate)
 * - Manage auth state (received from props)
 */

const AppBar = styled(MuiAppBar)(({ theme }) => ({
  borderWidth: 0,
  borderBottomWidth: 1,
  borderStyle: 'solid',
  borderColor: (theme.vars ?? theme).palette.divider,
  zIndex: theme.zIndex.drawer + 1,
  boxShadow: 'none',
}));

const LogoContainer = styled('div')({
  position: 'relative',
  height: 40,
  display: 'flex',
  alignItems: 'center',
  '& img': {
    maxHeight: 40,
  },
});

export interface HeaderProps {
  /** Logo element to display */
  logo?: React.ReactNode;
  /** Title text to display */
  title?: string;
  /** Whether the menu is currently open */
  menuOpen: boolean;
  /** Callback when menu toggle is clicked */
  onToggleMenu: (open: boolean) => void;
  /** Whether user is authenticated */
  isAuthenticated: boolean;
  /** Current user data */
  user?: User | null;
  /** Callback when logout button is clicked */
  onLogout: () => void;
}

export default function Header({
  logo,
  title,
  menuOpen,
  onToggleMenu,
  isAuthenticated,
  user,
  onLogout,
}: HeaderProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const hoverTimeout = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    // This code runs whenever 'user' changes.
    if (!user) {
      setAnchorEl(null); // Close the menu if user logs out
    }
  }, [user]); // <--- "Watch the 'user' variable. If it changes, run this code."

  const handleMenuOpen = React.useCallback(() => {
    onToggleMenu(!menuOpen);
  }, [menuOpen, onToggleMenu]);

  const getMenuIcon = React.useCallback(
    (isExpanded: boolean) => {
      const expandMenuActionText = t('common.expand');
      const collapseMenuActionText = t('common.collapse');

      return (
        <Tooltip
          title={`${isExpanded ? collapseMenuActionText : expandMenuActionText} menu`}
          enterDelay={1000}
        >
          <div>
            <IconButton
              size="small"
              aria-label={`${isExpanded ? collapseMenuActionText : expandMenuActionText} navigation menu`}
              onClick={handleMenuOpen}
            >
              {isExpanded ? <MenuOpenIcon /> : <MenuIcon />}
            </IconButton>
          </div>
        </Tooltip>
      );
    },
    [handleMenuOpen, t]
  );

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current);
    }
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    hoverTimeout.current = setTimeout(() => {
      setAnchorEl(null);
    }, 200);
  };

  // 3. Keep open if mouse enters the menu itself
  const handlePopoverEnter = () => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current);
    }
  };

  const open = Boolean(anchorEl);

  const getAvatarSrc = () => {
    if (!user?.defaultAvatar) return undefined;

    // Only return the URL if the key exists in our map
    return avatarMap[user.defaultAvatar];
  };

  return (
    <AppBar
      color="inherit"
      position="sticky"
      sx={{ displayPrint: 'none', height: 'fit-content' }}
      role="banner"
    >
      <Toolbar sx={{ backgroundColor: 'inherit' }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{
            flexWrap: 'wrap',
            width: '100%',
          }}
          role="menubar"
          aria-label="Main navigation"
        >
          <Stack direction="row" alignItems="center">
            <Box sx={{ mr: 1 }}>{getMenuIcon(menuOpen)}</Box>
            <Link
              to="/"
              style={{ textDecoration: 'none' }}
              aria-label="Go to home page"
            >
              <Stack direction="row" alignItems="center">
                {logo ? (
                  <LogoContainer aria-hidden="true">{logo}</LogoContainer>
                ) : null}
                {title ? (
                  <Typography
                    variant="h6"
                    component="h1"
                    sx={{
                      color: (theme.vars ?? theme).palette.primary.main,
                      fontWeight: '700',
                      ml: 1,
                      whiteSpace: 'nowrap',
                      lineHeight: 1,
                    }}
                  >
                    {title}
                  </Typography>
                ) : null}
              </Stack>
            </Link>
          </Stack>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ marginLeft: 'auto' }}
            role="toolbar"
            aria-label="Header actions"
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <ThemeSwitcher />
              {isAuthenticated ? (
                <>
                  <Button
                    component={Link}
                    to="/account"
                    onMouseEnter={handlePopoverOpen}
                    onMouseLeave={handlePopoverClose}
                    aria-haspopup="true"
                    size="small"
                    sx={{
                      border: 'none',
                      '&:hover': { border: 'none' },
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <Avatar
                        sx={{
                          width: 30,
                          height: 30,
                          m: 0.2,
                          bgcolor: 'primary.main',
                          fontSize: '1rem',
                        }}
                        src={getAvatarSrc()}
                      >
                        {user?.username?.charAt(0).toUpperCase()}
                      </Avatar>
                    </div>
                  </Button>
                  <Popover
                    id="mouse-over-popover"
                    sx={{ pointerEvents: 'none' }}
                    open={open}
                    onClose={handlePopoverClose}
                    anchorEl={anchorEl}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                    disableRestoreFocus
                    PaperProps={{
                      onMouseEnter: handlePopoverEnter, // Cancel closing if mouse enters menu
                      onMouseLeave: handlePopoverClose, // Resume closing if mouse leaves menu
                      sx: { pointerEvents: 'auto' },
                    }}
                  >
                    <List>
                      <ListItemText
                        sx={{ m: 2 }}
                        primary={user?.email}
                        primaryTypographyProps={{ align: 'center' }}
                      />
                      <ListItemAvatar
                        sx={{ display: 'flex', justifyContent: 'center' }}
                      >
                        <Avatar
                          sx={{
                            width: 45,
                            height: 45,
                            m: 0.2,
                            bgcolor: 'primary.main',
                            fontSize: '1rem',
                          }}
                          src={getAvatarSrc()}
                        >
                          {user?.username?.charAt(0).toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        sx={{ m: 2 }}
                        primary={'Hi, ' + user?.username + '!'}
                        primaryTypographyProps={{ align: 'center' }}
                      />
                      <ListItem>
                        <Button
                          component={Link}
                          to="/account"
                          variant="contained"
                          fullWidth
                        >
                          Change account information
                        </Button>
                      </ListItem>
                      <ListItem>
                        <Button
                          onClick={onLogout}
                          variant="contained"
                          color="error"
                          fullWidth
                        >
                          Log out
                        </Button>
                      </ListItem>
                    </List>
                  </Popover>
                </>
              ) : (
                <Button
                  component={Link}
                  to="/auth"
                  variant="contained"
                  size="small"
                >
                  Log In
                </Button>
              )}
            </Stack>
          </Stack>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
