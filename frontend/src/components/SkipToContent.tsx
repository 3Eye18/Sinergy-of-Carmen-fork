import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';

interface SkipToContentProps {
  targetId?: string;
  children?: React.ReactNode;
}

export default function SkipToContent({
  targetId = 'main-content',
  children = 'Skip to main content',
}: SkipToContentProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Show skip link when Tab is pressed
      if (event.key === 'Tab' && !event.shiftKey) {
        if (linkRef.current) {
          linkRef.current.style.display = 'block';
        }
      }
    };

    const handleClick = () => {
      // Hide skip link after clicking
      if (linkRef.current) {
        linkRef.current.style.display = 'none';
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    if (linkRef.current) {
      linkRef.current.addEventListener('click', handleClick);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (linkRef.current) {
        linkRef.current.removeEventListener('click', handleClick);
      }
    };
  }, []);

  return (
    <Box
      component="a"
      ref={linkRef}
      href={`#${targetId}`}
      sx={{
        position: 'absolute',
        top: -40,
        left: 6,
        background: 'primary.main',
        color: 'primary.contrastText',
        padding: '8px 16px',
        textDecoration: 'none',
        borderRadius: 1,
        zIndex: 9999,
        display: 'none',
        fontSize: '0.875rem',
        fontWeight: 500,
        '&:focus': {
          top: 6,
          display: 'block',
        },
        '&:hover': {
          backgroundColor: 'primary.dark',
        },
      }}
    >
      {children}
    </Box>
  );
}
