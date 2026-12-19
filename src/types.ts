export type CategoryId = 'video-terbesar' | 'screenshot' | 'foto-terlama' | 'semua-media';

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
};
