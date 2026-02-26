import { Box } from '@mui/material';
import logoWebp from '@/assets/logo.webp';

export default function LogoImage() {
  return (
    <Box
      component="img"
      src={logoWebp}
      alt="Logo"
      sx={{
        height: 40,
        maxHeight: 40,
        width: 'auto',
        objectFit: 'contain',
      }}
    />
  );
}
