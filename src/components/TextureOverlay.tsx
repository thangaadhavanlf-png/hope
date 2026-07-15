import { TEXTURES, themeState, useThemeVersion } from '../lib/themeStore';

/** Fixed full-page texture layer driven by the theme store. */
export default function TextureOverlay() {
  useThemeVersion();
  const tx = TEXTURES[themeState.texture];
  if (tx.opacity === 0) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] text-paper"
      style={{
        backgroundImage: tx.image,
        backgroundSize: tx.size,
        opacity: tx.opacity,
      }}
    />
  );
}
