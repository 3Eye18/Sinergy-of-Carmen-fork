// src/utils/avatars.ts

// 1. Import all images eagerly
// Note: glob patterns usually need real paths, aliases like '@/' might be flaky
// depending on Vite version. Using relative path is often safer.
const avatarModules = import.meta.glob('/src/assets/img/ava/*');

// 2. Create the Lookup Map
// Key = "avatar1.png" (What you save to DB)
// Value = "/assets/avatar1.x8z9.png" (What you show in <img>)
export const avatarMap: Record<string, string> = {};

Object.entries(avatarModules).forEach(([path, module]: [string, any]) => {
  // Extract just the filename from the long path
  // "/src/assets/img/ava/avatar1.png" -> "avatar1.png"
  const filename = path.split('/').pop() || '';
  console.log('filename:', filename);
  console.log('module.default:', module.default);

  if (filename) {
    avatarMap[filename] = module.default;
  }
});
