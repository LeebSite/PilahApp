import type { MediaItem } from '../types';
import { isDownloadAlbum, isScreenRecording, isWhatsAppAlbum } from './smartCategories';

/**
 * iOS tidak memberi penanda resmi bahwa media berasal dari kamera.
 * Fungsi ini hanya dugaan metadata: nama file pola kamera iPhone,
 * bukan screenshot atau rekaman layar, dan bukan dari album kiriman.
 */
const CAMERA_FILENAME = /^IMG(_E)?_?\d{3,}\.(HEIC|HEIF|JPG|JPEG|PNG|MOV|MP4)$/i;

export function isLikelyCameraMedia(
  item: Pick<MediaItem, 'filename'> & Partial<Pick<MediaItem, 'mediaSubtypes' | 'albumTitle'>>,
): boolean {
  if (!item.filename || !CAMERA_FILENAME.test(item.filename.trim())) return false;
  if (item.mediaSubtypes?.includes('screenshot')) return false;
  if (isScreenRecording(item)) return false;
  if (isWhatsAppAlbum(item.albumTitle) || isDownloadAlbum(item.albumTitle)) return false;
  return true;
}
