import * as React from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import { Outlet } from 'react-router';
import { HeaderContainer } from '@/containers/HeaderContainer';
import Sidebar from '@/components/Sidebar';
import LogoImage from '@/components/LogoImage';
import SkipToContent from '@/components/SkipToContent';
import {
  useKeyboardShortcut,
  KEYBOARD_SHORTCUTS,
} from '@/hooks/useKeyboardShortcut';

/**
 * Layout - Main application layout component
 *
 * This component:
 * - Manages navigation state (expanded/collapsed)
 * - Renders HeaderContainer, Sidebar, and main content area
 * - Handles responsive behavior for mobile/desktop
 * - Manages keyboard shortcuts
 *
 * Note: Layout can have its own state for UI management (navigation toggle).
 * It uses HeaderContainer which handles auth-related logic.
 */
export default React.memo(function Layout() {
  const theme = useTheme();

  const [isDesktopNavigationExpanded, setIsDesktopNavigationExpanded] =
    React.useState(true);
  const [isMobileNavigationExpanded, setIsMobileNavigationExpanded] =
    React.useState(false);

  const isOverMdViewport = useMediaQuery(theme.breakpoints.up('md'));

  const isNavigationExpanded = React.useMemo(
    () =>
      isOverMdViewport
        ? isDesktopNavigationExpanded
        : isMobileNavigationExpanded,
    [isOverMdViewport, isDesktopNavigationExpanded, isMobileNavigationExpanded]
  );

  const setIsNavigationExpanded = React.useCallback(
    (newExpanded: boolean) => {
      if (isOverMdViewport) {
        setIsDesktopNavigationExpanded(newExpanded);
      } else {
        setIsMobileNavigationExpanded(newExpanded);
      }
    },
    [
      isOverMdViewport,
      setIsDesktopNavigationExpanded,
      setIsMobileNavigationExpanded,
    ]
  );

  const handleToggleHeaderMenu = React.useCallback(
    (isExpanded: boolean) => {
      setIsNavigationExpanded(isExpanded);
    },
    [setIsNavigationExpanded]
  );

  // Keyboard shortcuts
  useKeyboardShortcut({
    shortcut: KEYBOARD_SHORTCUTS.ESCAPE,
    callback: () => {
      if (isNavigationExpanded && !isOverMdViewport) {
        setIsNavigationExpanded(false);
      }
    },
  });

  const layoutRef = React.useRef<HTMLDivElement>(null);

  return (
    <Box
      ref={layoutRef}
      sx={{
        position: 'relative',
      }}
    >
      <SkipToContent />
      <HeaderContainer
        logo={<LogoImage />}
        title=""
        menuOpen={isNavigationExpanded}
        onToggleMenu={handleToggleHeaderMenu}
      />
      <Box
        sx={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
        }}
      >
        <Sidebar
          expanded={isNavigationExpanded}
          setExpanded={setIsNavigationExpanded}
          container={layoutRef?.current ?? undefined}
        />
        <Box
          component="main"
          id="main-content"
          sx={{
            flex: 1,
            border: '1px solid',
            borderColor: 'divider',
            borderTop: 'none',
            borderLeft: 'none',
            borderBottom: 'none',
            padding: 2,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
});
