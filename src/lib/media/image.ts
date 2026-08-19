/** Maximum edge length for stored captures. Keeps browser storage usable. */
const MAX_EDGE = 1024;
const QUALITY = 0.68;

/** Downscales an image file to a JPEG data URL small enough to store and re-download. */
export function compressImage(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Could not decode the image."));
      image.onload = () => {
        const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Canvas is unavailable on this device."));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", QUALITY));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function fileToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/** Stamps a still frame with the batch ID, candidate and capture time. */
export function watermark(dataUrl: string, lines: string[]): Promise<string> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onerror = () => resolve(dataUrl);
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      if (!context) return resolve(dataUrl);
      context.drawImage(image, 0, 0);
      const size = Math.max(12, Math.round(canvas.width / 42));
      const padding = Math.round(size * 0.6);
      const boxHeight = lines.length * (size + 4) + padding;
      context.fillStyle = "rgba(12,21,36,0.62)";
      context.fillRect(0, canvas.height - boxHeight, canvas.width, boxHeight);
      context.fillStyle = "#ffffff";
      context.font = `${size}px sans-serif`;
      lines.forEach((line, index) => {
        context.fillText(line, padding / 2, canvas.height - boxHeight + padding / 2 + (index + 1) * (size + 2));
      });
      resolve(canvas.toDataURL("image/jpeg", QUALITY));
    };
    image.src = dataUrl;
  });
}
