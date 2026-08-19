/** Public paths of the two marks that head every printed document. */
export const SCALE_LOGO = "/logo.png";
export const LSSC_LOGO = "/lssc-logo.png";

export interface LogoImage {
  dataUrl: string;
  width: number;
  height: number;
}

const cache = new Map<string, LogoImage | null>();

function read(path: string): Promise<LogoImage | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onerror = () => resolve(null);
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) return resolve(null);
      context.drawImage(image, 0, 0);
      resolve({ dataUrl: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height });
    };
    image.src = path;
  });
}

/** Loads a logo once and keeps it for the rest of the session. */
export async function loadLogo(path: string): Promise<LogoImage | null> {
  if (cache.has(path)) return cache.get(path) ?? null;
  const image = await read(path);
  cache.set(path, image);
  return image;
}

export async function loadBrandLogos(): Promise<{ scale: LogoImage | null; lssc: LogoImage | null }> {
  const [scale, lssc] = await Promise.all([loadLogo(SCALE_LOGO), loadLogo(LSSC_LOGO)]);
  return { scale, lssc };
}

/** Height to draw a logo at, for a given box height, keeping its proportions. */
export function scaledWidth(image: LogoImage, height: number): number {
  return (image.width / image.height) * height;
}
