/**
 * Gets the text out of a payslip file, entirely in the browser:
 * - a PDF with text: read directly (unpdf / PDF.js);
 * - a photo, screenshot or scanned PDF: text recognition with Tesseract.
 * The file is never uploaded. Tesseract downloads its program and the Dutch
 * language model once (from a CDN); the image itself stays here.
 */

export type Stage = "pdf" | "voorbereiden" | "model" | "herkennen";
export type OnProgress = (stage: Stage, progress?: number) => void;

/** Small screenshots read badly: OCR is run on an image at least this wide. */
const OCR_WIDTH = 2400;
/** Below this, a PDF has no usable text layer (a scan). */
const MIN_TEXT = 40;

export const ACCEPTED = "application/pdf,image/png,image/jpeg,image/webp";

export function isSupported(file: File) {
  return (
    file.type === "application/pdf" ||
    /\.pdf$/i.test(file.name) ||
    /^image\/(png|jpe?g|webp)$/.test(file.type)
  );
}

export async function extractText(
  file: File,
  onProgress: OnProgress = () => {},
): Promise<string> {
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf) return recognise([await prepareImage(file)], onProgress);

  onProgress("pdf");
  const { getDocumentProxy, extractTextItems } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
  const { items } = await extractTextItems(pdf);
  const text = items.map(toLines).join("\n");
  if (text.replace(/\s/g, "").length >= MIN_TEXT) return text;

  // A scanned PDF: draw each page and recognise it like a photo.
  onProgress("voorbereiden");
  const pages: HTMLCanvasElement[] = [];
  for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
    const page = await pdf.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: OCR_WIDTH / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const context = canvas.getContext("2d");
    if (!context) continue;
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    pages.push(enhance(canvas));
  }
  return recognise(pages, onProgress);
}

/** PDF text items → lines, top to bottom, left to right. */
function toLines(items: { str: string; x: number; y: number }[]): string {
  const rows: { y: number; parts: { x: number; str: string }[] }[] = [];
  for (const item of items) {
    if (!item.str.trim()) continue;
    // Items within 3 points vertically belong to the same line.
    const row = rows.find((r) => Math.abs(r.y - item.y) < 3);
    if (row) row.parts.push({ x: item.x, str: item.str });
    else rows.push({ y: item.y, parts: [{ x: item.x, str: item.str }] });
  }
  return rows
    .sort((a, b) => b.y - a.y)
    .map((r) =>
      r.parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.str.trim())
        .join("   "),
    )
    .join("\n");
}

/** Scale up and add contrast: Tesseract reads small, soft text much better then. */
async function prepareImage(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(4, Math.max(1, OCR_WIDTH / bitmap.width));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas niet beschikbaar");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return enhance(canvas);
}

/** Grayscale with extra contrast, drawn onto a fresh canvas. */
function enhance(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d");
  if (!context) return source;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.filter = "grayscale(1) contrast(1.25)";
  context.drawImage(source, 0, 0);
  return canvas;
}

async function recognise(
  images: HTMLCanvasElement[],
  onProgress: OnProgress,
): Promise<string> {
  onProgress("model", 0);
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker("nld", 1, {
    logger: (m) => {
      if (m.status === "recognizing text") onProgress("herkennen", m.progress);
      else onProgress("model", m.progress);
    },
  });
  try {
    // One block of text with table columns; keep the spacing between them.
    await worker.setParameters({
      tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
      user_defined_dpi: "300",
      preserve_interword_spaces: "1",
    });
    const texts: string[] = [];
    for (const image of images) {
      const { data } = await worker.recognize(image);
      texts.push(data.text);
    }
    return texts.join("\n");
  } finally {
    await worker.terminate();
  }
}
