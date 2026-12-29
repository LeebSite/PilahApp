export type CategoryId =
  | 'hasil-kamera'
  | 'video-terbesar'
  | 'screenshot'
  | 'foto-terlama'
  | 'semua-media'
  | 'rekaman-layar'
  | 'media-whatsapp'
  | 'unduhan'
  | 'gambar-kecil'
  | 'video-panjang';

export type Decision = 'keep' | 'skip' | 'trash';

export type SessionMode = 'new' | 'review';

export type MediaItem = {
  id: string;
  filename: string | null;
  mediaType: 'image' | 'video';
  width: number | null;
  height: number | null;
  duration: number | null;
  creationTime: number | null;
  sizeBytes: number | null;
  isInCloud: boolean | null;
  albumTitle: string | null;
  mediaSubtypes?: string[];
};

export type StorageInfo = {
  totalBytes: number;
  availableBytes: number;
  photoCount: number;
  videoCount: number;
  screenshotCount: number;
  remainingPhotoCount: number;
  remainingVideoCount: number;
  remainingScreenshotCount: number;
  screenRecordingCount: number;
  remainingScreenRecordingCount: number;
  smallImageCount: number;
  remainingSmallImageCount: number;
  longVideoCount: number;
  remainingLongVideoCount: number;
  cameraCount: number;
  remainingCameraCount: number;
  whatsAppCount: number | null;
  downloadCount: number | null;
};
