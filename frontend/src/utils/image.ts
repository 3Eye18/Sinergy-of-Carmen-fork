import type { Identity, MinIOConfig, EmbeddedImage } from '@/types';

/**
 * Get MinIO configuration from Vite environment variables (safe, non-throwing)
 * @returns MinIOConfig if configured, null otherwise
 */
const getMinIOConfigSafe = (): MinIOConfig | null => {
  const endpoint = import.meta.env.VITE_MINIO_ENDPOINT as string | undefined;
  const bucket = import.meta.env.VITE_MINIO_BUCKET as string | undefined;

  if (!endpoint || !bucket) {
    return null;
  }

  return {
    endpoint: endpoint.replace(/\/$/, ''), // Remove trailing slash
    bucket,
  };
};

/**
 * Get MinIO configuration from Vite environment variables
 * @throws Error if required config is missing
 * @internal Used by isMinIOConfigured() for validation
 */
const getMinIOConfig = (): MinIOConfig => {
  const config = getMinIOConfigSafe();
  if (!config) {
    throw new Error(
      'MinIO configuration missing. Set VITE_MINIO_ENDPOINT and VITE_MINIO_BUCKET in .env file'
    );
  }
  return config;
};

/**
 * Generate full MinIO URL from relative path
 * @param path - Relative image path (e.g., "/img/unit/10101_normal_info.png")
 * @returns Full MinIO URL or empty string if config is missing or path is invalid
 * @example
 * getImageUrl("/img/unit/123.png")
 * // Returns: "https://minio.example.com/bucket/unit/123.png"
 */
export const getImageUrl = (path: string): string => {
  if (!path) {
    console.warn('[Image] Empty path provided');
    return '';
  }

  const config = getMinIOConfigSafe();
  if (!config) {
    console.warn(
      '[Image] MinIO configuration missing. Cannot generate image URL. Set VITE_MINIO_ENDPOINT and VITE_MINIO_BUCKET in .env file'
    );
    return '';
  }

  // Remove leading slash from path
  let cleanPath = path.startsWith('/') ? path.slice(1) : path;
  // Remove /img/ prefix if exists
  cleanPath = cleanPath.replace(/^img\//, '');
  return `${config.endpoint}/${config.bucket}/${cleanPath}`;
};

/**
 * Get identity profile image URL
 * @param identity - Identity object from API
 * @returns Full MinIO URL or empty string
 */
export const getIdentityProfileUrl = (
  identity: Identity | null | undefined
): string => {
  if (!identity?.images?.['unit-profile']?.src) {
    console.warn('[Image] No unit-profile image in identity');
    return '';
  }

  return getImageUrl(identity.images['unit-profile'].src);
};

/**
 * Get identity skill image URLs
 * @param identity - Identity object from API
 * @returns Array of MinIO URLs
 */
export const getIdentitySkillUrls = (
  identity: Identity | null | undefined
): string[] => {
  if (!identity?.images?.skill || !Array.isArray(identity.images.skill)) {
    return [];
  }

  return identity.images.skill
    .filter((img): img is EmbeddedImage => !!img?.src)
    .map((img) => getImageUrl(img.src));
};

/**
 * Validate MinIO configuration
 * @returns true if config is valid
 */
export const isMinIOConfigured = (): boolean => {
  try {
    getMinIOConfig();
    return true;
  } catch {
    return false;
  }
};
