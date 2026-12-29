import type { MediaItem } from '../types';

/**
 * Kategori sampah cerdas yang hanya memakai metadata nyata dari galeri:
 * subtype iOS, nama album, resolusi, dan durasi. Foto blur atau gelap
 * tidak diklaim karena itu butuh membaca piksel gambar.
 */

export const SMALL_IMAGE_MAX_PIXELS = 1_000_000;
export const LONG_VIDEO_MIN_MS = 5 * 60 * 1000;

const WHATSAPP_ALBUM = /whats\s?app/i;
const DOWNLOAD_ALBUM = /^(downloads?|unduhan|saved|tersimpan|telegram|instagram|facebook|twitter|x)$/i;

export function isWhatsAppAlbum(title: string | null | undefined): boolean {
  return title != null && WHATSAPP_ALBUM.test(title.trim());
}

export function isDownloadAlbum(title: string | null | undefined): boolean {
  return title != null && DOWNLOAD_ALBUM.test(title.trim());
}

export function isSmallImage(item: Pick<MediaItem, 'mediaType' | 'width' | 'height'>): boolean {
  if (item.mediaType !== 'image' || !item.width || !item.height) return false;
  return item.width * item.height <= SMALL_IMAGE_MAX_PIXELS;
}

export function isLongVideo(item: Pick<MediaItem, 'mediaType' | 'duration'>): boolean {
  return item.mediaType === 'video' && item.duration != null && item.duration >= LONG_VIDEO_MIN_MS;
}

export function isScreenRecording(item: Pick<MediaItem, 'mediaSubtypes'>): boolean {
  return item.mediaSubtypes?.includes('screenRecording') ?? false;
}
