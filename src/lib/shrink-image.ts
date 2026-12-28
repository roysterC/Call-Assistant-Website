import { LOGO_MAX, PHOTO_MAX } from "./card-design";

/** Reads a picture someone chose. Rejects if the browser can't show it. */
async function load(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("no size");
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, pen: canvas.getContext("2d", { willReadFrequently: true })! };
}

/** As a JPEG small enough for the waitlist to keep. Redrawing also drops the camera's details, such as where it was taken. */
function jpeg(canvas: HTMLCanvasElement, max: number) {
  for (const quality of [0.88, 0.7, 0.5, 0.3]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= max) return url;
  }
  throw new Error("too big");
}

/** Cropped to the card's wide picture. */
export async function shrinkPhoto(file: File) {
  const image = await load(file);
  const { canvas, pen } = canvasOf(750, 288);
  const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
  pen.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  return jpeg(canvas, PHOTO_MAX);
}

/**
 * Fitted to the round badge. A solid square fills it. Anything else sits
 * inside with space round it, on white, or on black when the logo is pale.
 */
export async function shrinkLogo(file: File) {
  const image = await load(file);
  const size = 192;
  const fit = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const [w, h] = [image.naturalWidth * fit, image.naturalHeight * fit];
  const plain = canvasOf(size, size);
  plain.pen.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);

  const pixels = plain.pen.getImageData(0, 0, size, size).data;
  let seen = 0;
  let light = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3] / 255;
    seen += alpha;
    light += (alpha * (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114)) / 255;
  }
  const solid = seen > size * size * 0.97;

  const { canvas, pen } = canvasOf(size, size);
  pen.fillStyle = !solid && light / seen > 0.8 ? "#1c1a1e" : "#ffffff";
  pen.fillRect(0, 0, size, size);
  // As big as its corners allow inside the circle.
  const inset = solid ? 1 : (size * 0.92) / Math.hypot(w, h);
  pen.drawImage(plain.canvas, (size * (1 - inset)) / 2, (size * (1 - inset)) / 2, size * inset, size * inset);
  return jpeg(canvas, LOGO_MAX);
}
