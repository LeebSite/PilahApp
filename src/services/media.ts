import { File, Paths } from 'expo-file-system';
import {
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

import { isExcludedFromSession, type DecisionRecord } from '../lib/decisions';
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
  };
}

function categoryQuery(category: CategoryId, offset = 0): Query {
  switch (category) {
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
  let offset = 0;

  for (;;) {
    const metadata = await categoryQuery(category, offset).exeForMetadata();
    for (const item of metadata.map(toMediaItem)) {
      if (item && !isExcludedFromSession(decisions.get(item.id), now, mode)) {
        candidates.push(item);
      }
    }
    offset += metadata.length;
    if (metadata.length < CANDIDATE_LIMIT) break;
    if (mode === 'new' && candidates.length >= target) break;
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
