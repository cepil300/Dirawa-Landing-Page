import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';
import { sanitizeSlugId } from './siteData';

export interface CompressedImageResult {
  blob: Blob;
  ext: 'webp' | 'jpg';
  contentType: 'image/webp' | 'image/jpeg';
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

const DEFAULT_MAX_DIMENSION = 1000;
const TARGET_MAX_BYTES = 180 * 1024; // 180 KB target for crisp, lightweight web photos
const MAX_RAW_BYTES = 20 * 1024 * 1024; // 20 MB safety guard
const QUALITY_STEPS = [0.82, 0.76, 0.7, 0.62, 0.55];

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: 'image/webp' | 'image/jpeg',
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function decodeImageSource(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement if createImageBitmap fails on this file/browser
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('File gambar tidak dapat dibaca.'));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1).replace('.', ',')} MB`;
}

/**
 * Resizes and adaptively compresses an image client-side into WebP (with JPEG
 * fallback) so photos stay sharp on Retina displays while consuming minimal storage.
 */
export async function compressImage(
  file: File,
  options?: { maxDimension?: number; targetBytes?: number }
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih file gambar (JPG, PNG, atau WebP).');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Ukuran file asli terlalu besar (maksimal 20 MB).');
  }

  const maxDim = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const targetBytes = options?.targetBytes ?? TARGET_MAX_BYTES;
  const decoded = await decodeImageSource(file);

  try {
    const scale = Math.min(1, maxDim / Math.max(decoded.width, decoded.height));
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung kompresi gambar.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    decoded.draw(ctx, width, height);

    // Prefer WebP for smaller size at equal sharpness; fall back to JPEG
    let contentType: 'image/webp' | 'image/jpeg' = 'image/webp';
    let ext: 'webp' | 'jpg' = 'webp';
    let bestBlob = await canvasToBlob(canvas, contentType, QUALITY_STEPS[0]);

    if (!bestBlob || bestBlob.type !== 'image/webp') {
      contentType = 'image/jpeg';
      ext = 'jpg';
      bestBlob = await canvasToBlob(canvas, contentType, QUALITY_STEPS[0]);
    }

    if (!bestBlob) {
      throw new Error('Gagal mengompres gambar.');
    }

    // Step quality down gently only if still above targetBytes
    for (let i = 1; i < QUALITY_STEPS.length; i++) {
      if (bestBlob.size <= targetBytes) break;
      const nextBlob = await canvasToBlob(canvas, contentType, QUALITY_STEPS[i]);
      if (nextBlob && nextBlob.size < bestBlob.size) {
        bestBlob = nextBlob;
      }
    }

    return {
      blob: bestBlob,
      ext,
      contentType,
      width,
      height,
      originalSize: file.size,
      compressedSize: bestBlob.size,
    };
  } finally {
    decoded.cleanup();
  }
}

export async function uploadCompressedImage(
  compressed: CompressedImageResult,
  folder: 'menu-images' | 'site-images',
  nameHint: string
): Promise<string> {
  const safeSlug = sanitizeSlugId(nameHint) || 'dirawa-img';
  const filePath = `${folder}/${safeSlug}-${Date.now()}.${compressed.ext}`;
  const storageRef = ref(storage, filePath);

  try {
    await uploadBytes(storageRef, compressed.blob, {
      contentType: compressed.contentType,
      cacheControl: 'public, max-age=31536000',
    });
    return await getDownloadURL(storageRef);
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'storage/unauthorized') {
      throw new Error(
        'Izin upload ditolak. Pastikan aturan Firebase Storage sudah mengizinkan akun admin upload ke folder menu-images.'
      );
    }
    if (code === 'storage/bucket-not-found') {
      throw new Error(
        'Firebase Storage belum aktif. Aktifkan dulu menu Storage di Firebase Console.'
      );
    }
    throw new Error(
      'Gagal mengunggah foto ke Firebase Storage. Pastikan Storage sudah aktif dan koneksi internet stabil.'
    );
  }
}
