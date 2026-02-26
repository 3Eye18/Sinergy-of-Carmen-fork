/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_HOST?: string;
  readonly VITE_BACKEND_PORT?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_PROTOCOL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_JWT_ACCESS_TOKEN_EXPIRY_MINUTES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Declare module for image imports
declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.gif' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.ico' {
  const src: string;
  export default src;
}
