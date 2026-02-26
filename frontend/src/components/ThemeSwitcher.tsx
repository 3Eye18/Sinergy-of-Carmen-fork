import * as React from 'react';
import { useColorScheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useTranslation } from '@/hooks';

export default function ThemeSwitcher() {
  const { mode, setMode } = useColorScheme();
  const { t } = useTranslation();

  const toggleMode = React.useCallback(() => {
    const newMode = mode === 'dark' ? 'light' : 'dark';
    setMode(newMode);
  }, [mode, setMode]);

  const isLimbus = mode === 'dark'; // Dark mode = Limbus, Light mode = Ruina

  return (
    <Tooltip
      title={
        isLimbus ? t('theme.switch_to_ruina') : t('theme.switch_to_limbus')
      }
      enterDelay={1000}
    >
      <IconButton
        size="small"
        aria-label={
          isLimbus ? t('theme.switch_to_ruina') : t('theme.switch_to_limbus')
        }
        onClick={toggleMode}
        sx={{
          color: 'text.primary',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
      >
        {isLimbus ? <LightModeIcon /> : <DarkModeIcon />}
      </IconButton>
    </Tooltip>
  );
}
