import { LOGO_AT, LOGO_MAX, PHOTO_AT, PHOTO_MAX, PHOTO_RANGE, type CardDesign } from "./card-design";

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

/** As a file small enough to store with the design. Redrawing also drops the camera's details, such as where it was taken. */
function pack(canvas: HTMLCanvasElement, max: number) {
  for (const quality of [0.86, 0.72, 0.58, 0.44]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= max) return url;
  }
  return null;
}

/** All of the picture, as the owner chooses later which part shows. Big enough to be enlarged a little. */
export async function shrinkPhoto(file: File): Promise<Pick<CardDesign, "photo" | "photoAt">> {
  const image = await load(file);
  const shape = image.naturalWidth / image.naturalHeight;
  // Long and thin enough and there'd be nothing to see.
  if (shape < PHOTO_RANGE.shape[0] || shape > PHOTO_RANGE.shape[1]) throw new Error("too thin");
  for (const longest of [1400, 1100, 800, 560]) {
    const scale = Math.min(1, longest / Math.max(image.naturalWidth, image.naturalHeight));
    const { canvas, pen } = canvasOf(Math.max(1, Math.round(image.naturalWidth * scale)), Math.max(1, Math.round(image.naturalHeight * scale)));
    // A see-through picture would otherwise turn black.
    pen.fillStyle = "#ffffff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    const photo = pack(canvas, PHOTO_MAX);
    if (photo) return { photo, photoAt: { ...PHOTO_AT, shape } };
  }
  throw new Error("too big");
}

/**
 * Fitted to a square. A solid picture starts by filling the round badge, in a
 * circle of its own edge's colour. Anything else starts with its corners
 * inside, on white, or on near-black when the logo is pale.
 */
export async function shrinkLogo(file: File): Promise<Pick<CardDesign, "logo" | "logoAt">> {
  const image = await load(file);
  const size = 256;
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
  if (!seen) throw new Error("nothing to see");
  const solid = seen > size * size * 0.97;
  const corner = `#${[...pixels.slice(0, 3)].map((c) => c.toString(16).padStart(2, "0")).join("")}` as const;
  const back = solid ? corner : light / seen > 0.8 ? "#1c1a1e" : LOGO_AT.back;
  const logoAt = { ...LOGO_AT, back, zoom: solid ? 1 : +((size * 0.92) / Math.hypot(w, h)).toFixed(3) };

  const png = plain.canvas.toDataURL("image/png");
  if (png.length <= LOGO_MAX) return { logo: png, logoAt };
  // Too detailed for a PNG. A JPEG can't be see-through, so it takes its circle's colour with it.
  const { canvas, pen } = canvasOf(size, size);
  pen.fillStyle = back;
  pen.fillRect(0, 0, size, size);
  pen.drawImage(plain.canvas, 0, 0);
  const logo = pack(canvas, LOGO_MAX);
  if (!logo) throw new Error("too big");
  return { logo, logoAt };
}
