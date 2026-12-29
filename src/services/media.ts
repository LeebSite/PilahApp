import { File, Paths } from 'expo-file-system';
import {
  Album,
  Asset,
  AssetField,
  MediaSubtype,
  MediaType,
  Query,
  getPermissionsAsync,
  presentPermissionsPicker,
  requestPermissionsAsync,
  type AssetMetadata,
  type PermissionResponse,
} from 'expo-media-library';

import { isLikelyCameraMedia } from '../lib/cameraMedia';
import { isExcludedFromSession, type DecisionRecord } from '../lib/decisions';
import {
  findExactCandidates,
  findSimilarGroups,
  groupExactByHash,
  hashBytes,
  sortDuplicateGroups,
  type DuplicateGroup,
} from '../lib/duplicates';
import {
  isDownloadAlbum,
  isLongVideo,
  isScreenRecording,
  isSmallImage,
  isWhatsAppAlbum,
  LONG_VIDEO_MIN_MS,
} from '../lib/smartCategories';
import type { CategoryId, MediaItem, SessionMode, StorageInfo } from '../types';

export const SESSION_LIMIT = 50;
const CANDIDATE_LIMIT = 200;
const VIDEO_SIZE_CHECK_LIMIT = 60;
const COUNT_PAGE_SIZE = 1000;

export type PermissionState = {
  granted: boolean;
  accessPrivileges: 'all' | 'limited' | 'none';
  canAskAgain: boolean;
};

function toPermissionState(response: PermissionResponse): PermissionState {
  return {
    granted: response.granted,
    accessPrivileges: response.accessPrivileges ?? (response.granted ? 'all' : 'none'),
    canAskAgain: response.canAskAgain,
  };
}

export async function checkPermission(): Promise<PermissionState> {
  return toPermissionState(await getPermissionsAsync());
}

export async function requestPermission(): Promise<PermissionState> {
  return toPermissionState(await requestPermissionsAsync());
}

export async function openLimitedPicker(): Promise<void> {
  await presentPermissionsPicker(['photo', 'video']);
}

function toMediaItem(metadata: AssetMetadata): MediaItem | null {
  if (metadata.mediaType !== MediaType.IMAGE && metadata.mediaType !== MediaType.VIDEO) {
    return null;
  }
  return {
    id: metadata.id,
    filename: metadata.filename,
    mediaType: metadata.mediaType === MediaType.VIDEO ? 'video' : 'image',
    width: metadata.width,
    height: metadata.height,
    duration: metadata.duration,
    creationTime: metadata.creationTime,
    sizeBytes: null,
    isInCloud: null,
    albumTitle: null,
    mediaSubtypes: metadata.mediaSubtypes ? [...metadata.mediaSubtypes] : undefined,
  };
}

export async function loadStorageInfo(
  decisions: Map<string, DecisionRecord> = new Map(),
  now = Date.now(),
): Promise<StorageInfo> {
  let photoCount = 0;
  let videoCount = 0;
  let screenshotCount = 0;
  let remainingPhotoCount = 0;
  let remainingVideoCount = 0;
  let remainingScreenshotCount = 0;
  let screenRecordingCount = 0;
  let remainingScreenRecordingCount = 0;
  let smallImageCount = 0;
  let remainingSmallImageCount = 0;
  let cameraCount = 0;
  let remainingCameraCount = 0;
  let longVideoCount = 0;
  let remainingLongVideoCount = 0;
  let offset = 0;

  for (;;) {
    const page = await new Query()
      .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
      .limit(COUNT_PAGE_SIZE)
      .offset(offset)
      .exeForMetadata();
    for (const asset of page) {
      const remaining = !isExcludedFromSession(decisions.get(asset.id), now);
      const screenshot = asset.mediaSubtypes?.includes(MediaSubtype.SCREENSHOT) ?? false;
      if (asset.mediaType === MediaType.IMAGE) {
        photoCount += 1;
        if (remaining) remainingPhotoCount += 1;
      } else if (asset.mediaType === MediaType.VIDEO) {
        videoCount += 1;
        if (remaining) remainingVideoCount += 1;
      }
      if (screenshot) {
        screenshotCount += 1;
        if (remaining) remainingScreenshotCount += 1;
      }
      const item = toMediaItem(asset);
      if (item && isScreenRecording(item)) {
        screenRecordingCount += 1;
        if (remaining) remainingScreenRecordingCount += 1;
      }
      if (item && isSmallImage(item) && !screenshot) {
        smallImageCount += 1;
        if (remaining) remainingSmallImageCount += 1;
      }
      if (item && isLikelyCameraMedia(item)) {
        cameraCount += 1;
        if (remaining) remainingCameraCount += 1;
      }
      if (item && isLongVideo(item)) {
        longVideoCount += 1;
        if (remaining) remainingLongVideoCount += 1;
      }
    }
    if (page.length < COUNT_PAGE_SIZE) break;
    offset += page.length;
  }

  return {
    totalBytes: Paths.totalDiskSpace,
    availableBytes: Paths.availableDiskSpace,
    photoCount,
    videoCount,
    screenshotCount,
    remainingPhotoCount,
    remainingVideoCount,
    remainingScreenshotCount,
    screenRecordingCount,
    remainingScreenRecordingCount,
    smallImageCount,
    remainingSmallImageCount,
    longVideoCount,
    remainingLongVideoCount,
    cameraCount,
    remainingCameraCount,
    whatsAppCount: await albumAssetCount(isWhatsAppAlbum),
    downloadCount: await albumAssetCount(isDownloadAlbum),
  };
}

async function matchingAlbums(match: (title: string) => boolean): Promise<Album[]> {
  try {
    const metadata = await Album.getAlbumsMetadata();
    return metadata.filter((album) => match(album.title)).map((album) => new Album(album.id));
  } catch {
    return [];
  }
}

async function albumAssetCount(
  match: (title: string) => boolean,
): Promise<number | null> {
  const albums = await matchingAlbums(match);
  if (albums.length === 0) return null;
  let total = 0;
  for (const album of albums) {
    total += await album.getAssetCount().catch(() => 0);
  }
  return total;
}

function categoryQuery(category: CategoryId, offset = 0): Query {
  switch (category) {
    case 'hasil-kamera':
      return new Query()
        .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'video-terbesar':
      return new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.VIDEO)
        .orderBy({ key: AssetField.DURATION, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'screenshot':
      return new Query()
        .contains(AssetField.MEDIA_SUBTYPES, MediaSubtype.SCREENSHOT)
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'foto-terlama':
      return new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
        .orderBy({ key: AssetField.CREATION_TIME, ascending: true })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'rekaman-layar':
      return new Query()
        .contains(AssetField.MEDIA_SUBTYPES, MediaSubtype.SCREEN_RECORDING)
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'video-panjang':
      return new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.VIDEO)
        .gte(AssetField.DURATION, LONG_VIDEO_MIN_MS)
        .orderBy({ key: AssetField.DURATION, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'gambar-kecil':
      return new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
    case 'media-whatsapp':
    case 'unduhan':
      // Album ditangani terpisah di loadSessionItems.
      return new Query().limit(0);
    case 'semua-media':
      return new Query()
        .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT)
        .offset(offset);
  }
}

export async function resolveItemSize(item: MediaItem): Promise<MediaItem> {
  if (item.sizeBytes != null && item.isInCloud != null) return item;
  try {
    const asset = new Asset(item.id);
    const isInCloud = await asset.getIsInCloud().catch(() => null);
    if (isInCloud) {
      return { ...item, isInCloud: true, sizeBytes: null };
    }
    const uri = await asset.getUri();
    const size = new File(uri).size;
    return {
      ...item,
      isInCloud,
      sizeBytes: typeof size === 'number' && size > 0 ? size : null,
    };
  } catch {
    return item;
  }
}

export async function resolveAlbumTitle(item: MediaItem): Promise<MediaItem> {
  if (item.albumTitle) return item;
  try {
    const albums = await new Asset(item.id).getAlbums();
    if (albums.length === 0) return item;
    const title = await albums[0].getTitle();
    return { ...item, albumTitle: title };
  } catch {
    return item;
  }
}

async function mapWithConcurrency<T>(
  values: T[],
  concurrency: number,
  task: (value: T) => Promise<T>,
): Promise<T[]> {
  const results = [...values];
  let index = 0;
  async function worker() {
    while (index < values.length) {
      const current = index;
      index += 1;
      results[current] = await task(values[current]);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, values.length) }, () => worker()),
  );
  return results;
}

export async function loadSessionItems(
  category: CategoryId,
  decisions: Map<string, DecisionRecord>,
  mode: SessionMode = 'new',
  now = Date.now(),
): Promise<MediaItem[]> {
  const target = category === 'video-terbesar' ? CANDIDATE_LIMIT : SESSION_LIMIT;
  const candidates: MediaItem[] = [];
  const seen = new Set<string>();
  const accept = (item: MediaItem | null) => {
    if (!item || seen.has(item.id)) return;
    if (category === 'gambar-kecil' && !isSmallImage(item)) return;
    if (category === 'hasil-kamera' && !isLikelyCameraMedia(item)) return;
    if (isExcludedFromSession(decisions.get(item.id), now, mode)) return;
    seen.add(item.id);
    candidates.push(item);
  };

  if (category === 'media-whatsapp' || category === 'unduhan') {
    const albums = await matchingAlbums(
      category === 'media-whatsapp' ? isWhatsAppAlbum : isDownloadAlbum,
    );
    for (const album of albums) {
      let albumOffset = 0;
      for (;;) {
        const metadata = await new Query()
          .album(album)
          .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
          .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
          .limit(CANDIDATE_LIMIT)
          .offset(albumOffset)
          .exeForMetadata();
        for (const item of metadata.map(toMediaItem)) accept(item);
        albumOffset += metadata.length;
        if (metadata.length < CANDIDATE_LIMIT) break;
        if (mode === 'new' && candidates.length >= target) break;
      }
    }
    candidates.sort((a, b) => (b.creationTime ?? 0) - (a.creationTime ?? 0));
  } else {
    let offset = 0;
    for (;;) {
      const metadata = await categoryQuery(category, offset).exeForMetadata();
      for (const item of metadata.map(toMediaItem)) accept(item);
      offset += metadata.length;
      if (metadata.length < CANDIDATE_LIMIT) break;
      if (mode === 'new' && candidates.length >= target) break;
    }
  }

  const ordered =
    mode === 'review'
      ? [...candidates].sort(
          (a, b) =>
            (decisions.get(a.id)?.decidedAt ?? 0) - (decisions.get(b.id)?.decidedAt ?? 0),
        )
      : candidates;

  if (category === 'video-terbesar') {
    const toCheck = ordered.slice(0, VIDEO_SIZE_CHECK_LIMIT);
    const checked = await mapWithConcurrency(toCheck, 3, resolveItemSize);
    const rest = ordered.slice(VIDEO_SIZE_CHECK_LIMIT, CANDIDATE_LIMIT);
    return [...checked, ...rest]
      .sort((a, b) => (b.sizeBytes ?? -1) - (a.sizeBytes ?? -1))
      .slice(0, SESSION_LIMIT);
  }

  return ordered.slice(0, SESSION_LIMIT);
}

export const DUPLICATE_SCAN_LIMIT = 3000;

export type DuplicateScanResult = {
  groups: DuplicateGroup[];
  scannedCount: number;
  truncated: boolean;
};

async function hashItem(item: MediaItem): Promise<string | null> {
  try {
    const uri = await new Asset(item.id).getUri();
    const buffer = await new File(uri).arrayBuffer();
    return hashBytes(new Uint8Array(buffer));
  } catch {
    return null;
  }
}

/**
 * Pindai foto terbaru untuk duplikat dan foto mirip.
 * Metadata galeri tidak menyediakan ukuran file atau hash, jadi ukuran
 * dibaca per file lokal (yang di iCloud dilewati, tidak diunduh), lalu
 * kandidat seukuran dikonfirmasi dengan hash isi file.
 */
export async function loadDuplicateGroups(
  decisions: Map<string, DecisionRecord>,
  onProgress?: (message: string) => void,
): Promise<DuplicateScanResult> {
  const photos: MediaItem[] = [];
  let offset = 0;
  for (;;) {
    const page = await new Query()
      .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
      .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
      .limit(COUNT_PAGE_SIZE)
      .offset(offset)
      .exeForMetadata();
    for (const item of page.map(toMediaItem)) {
      // Item yang sudah di keranjang tidak perlu ditawarkan lagi.
      if (item && decisions.get(item.id)?.decision !== 'trash') photos.push(item);
    }
    offset += page.length;
    if (page.length < COUNT_PAGE_SIZE || photos.length >= DUPLICATE_SCAN_LIMIT) break;
  }
  const scanned = photos.slice(0, DUPLICATE_SCAN_LIMIT);
  const truncated = photos.length > DUPLICATE_SCAN_LIMIT;

  onProgress?.(`Memeriksa ukuran ${scanned.length.toLocaleString('id-ID')} foto terbaru.`);
  const sized = await mapWithConcurrency(scanned, 6, resolveItemSize);

  const candidates = findExactCandidates(sized);
  const candidateItems = candidates.flat();
  const hashById = new Map<string, string>();
  if (candidateItems.length > 0) {
    onProgress?.('Mengonfirmasi duplikat persis dari isi file.');
    await mapWithConcurrency(candidateItems, 3, async (item) => {
      const hash = await hashItem(item);
      if (hash) hashById.set(item.id, hash);
      return item;
    });
  }

  const exactGroups = groupExactByHash(candidates, hashById);
  const exactIds = new Set(exactGroups.flatMap((group) => group.items.map((item) => item.id)));
  const similarGroups = findSimilarGroups(sized, exactIds);

  return {
    groups: sortDuplicateGroups([...exactGroups, ...similarGroups]),
    scannedCount: scanned.length,
    truncated,
  };
}

export function resolveVideoUri(item: MediaItem): string {
  // expo-video memutar URI PHAsset (ph://...) lewat PhotoKit. Jalur file
  // hasil getUri() berada di sandbox Photos dan ditolak AVPlayer.
  return item.id.startsWith('ph://') || item.id.includes('://') ? item.id : `ph://${item.id}`;
}

export async function resolveVideoFileUri(item: MediaItem): Promise<string> {
  return new Asset(item.id).getUri();
}

export async function deleteItems(items: MediaItem[]): Promise<void> {
  await Asset.delete(items.map((item) => new Asset(item.id)));
}
