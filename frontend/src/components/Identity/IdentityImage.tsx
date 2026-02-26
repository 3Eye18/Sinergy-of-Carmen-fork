import { useState, useEffect, memo } from 'react';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

interface IdentityImageProps {
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  sx?: SxProps<Theme>;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  showError?: boolean;
}

/**
 * Reusable image component with automatic aspect ratio
 * Optimized with React.memo for performance
 */
const IdentityImage = memo(function IdentityImage({
  src,
  alt,
  width = '100%',
  height,
  borderRadius = 1,
  sx = {},
  objectFit = 'cover',
  showError = true,
}: IdentityImageProps) {
  const [error, setError] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [reloadToken, setReloadToken] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const maxRetries = 2;
  const defaultAspectRatio = 111 / 155; // 111x155

  const srcWithToken = reloadToken ? `${src}?_retry=${reloadToken}` : src;

  // Load image to get natural dimensions and calculate aspect ratio
  useEffect(() => {
    if (!srcWithToken || error) {
      setAspectRatio(null);
      return;
    }

    let cancelled = false;
    const img = new Image();

    img.onload = () => {
      if (!cancelled && img.naturalWidth && img.naturalHeight) {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
      }
    };

    img.onerror = () => {
      if (!cancelled) {
        setError(true);
        setAspectRatio(null);
      }
    };

    img.src = srcWithToken;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [srcWithToken, error]);

  useEffect(() => {
    if (!error || retryCount >= maxRetries) return;
    setIsRetrying(true);
    const timer = setTimeout(() => {
      setError(false);
      setRetryCount((count) => count + 1);
      setReloadToken(Date.now());
      setIsRetrying(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [error, retryCount, maxRetries]);

  // Placeholder for missing/error images - SVG fallback
  if (!src || error || isRetrying) {
    return (
      <Box
        sx={{
          width,
          aspectRatio: aspectRatio || defaultAspectRatio,
          height: height || (aspectRatio ? 'auto' : 'auto'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'grey.100',
          borderRadius,
          ...sx,
        }}
        role="img"
        aria-label={alt || 'Image placeholder'}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 400 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ maxWidth: '200px', maxHeight: '150px' }}
        >
          <rect width="400" height="300" fill="#f5f5f5" />
          <path
            d="M200 120c-22.091 0-40 17.909-40 40s17.909 40 40 40 40-17.909 40-40-17.909-40-40-40zm0 60c-11.046 0-20-8.954-20-20s8.954-20 20-20 20 8.954 20 20-8.954 20-20 20z"
            fill="#bdbdbd"
          />
          <path
            d="M280 100H120c-11.046 0-20 8.954-20 20v140c0 11.046 8.954 20 20 20h160c11.046 0 20-8.954 20-20V120c0-11.046-8.954-20-20-20zm0 160H120V120h160v140z"
            fill="#bdbdbd"
          />
          <path d="M140 240l40-50 30 40 40-60 50 70H140z" fill="#e0e0e0" />
          {showError && error && (
            <text
              x="200"
              y="290"
              textAnchor="middle"
              fill="#f44336"
              fontSize="14"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Image not found
            </text>
          )}
        </svg>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={srcWithToken}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        setError(true);
        console.error('[IdentityImage] Failed to load:', srcWithToken, e);
      }}
      onLoad={(e) => {
        const img = e.currentTarget;
        if (img.naturalWidth && img.naturalHeight) {
          setAspectRatio(img.naturalWidth / img.naturalHeight);
        }
      }}
      sx={{
        width,
        aspectRatio: aspectRatio || defaultAspectRatio,
        height: height || (aspectRatio ? 'auto' : 'auto'),
        objectFit,
        borderRadius,
        ...sx,
      }}
    />
  );
});

export default IdentityImage;
