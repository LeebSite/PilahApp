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
import type { CategoryId, MediaItem, StorageInfo } from '../types';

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

export async function loadStorageInfo(): Promise<StorageInfo> {
  let photoCount = 0;
  let videoCount = 0;
  let offset = 0;

  for (;;) {
    const page = await new Query()
      .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
      .limit(COUNT_PAGE_SIZE)
      .offset(offset)
      .exeForMetadata();
    for (const asset of page) {
      if (asset.mediaType === MediaType.IMAGE) photoCount += 1;
      else if (asset.mediaType === MediaType.VIDEO) videoCount += 1;
    }
    if (page.length < COUNT_PAGE_SIZE) break;
    offset += page.length;
  }

  let screenshotCount = 0;
  offset = 0;
  for (;;) {
    const page = await new Query()
      .contains(AssetField.MEDIA_SUBTYPES, MediaSubtype.SCREENSHOT)
      .limit(COUNT_PAGE_SIZE)
      .offset(offset)
      .exeForMetadata();
    screenshotCount += page.length;
    if (page.length < COUNT_PAGE_SIZE) break;
    offset += page.length;
  }

  return {
    totalBytes: Paths.totalDiskSpace,
    availableBytes: Paths.availableDiskSpace,
    photoCount,
    videoCount,
    screenshotCount,
  };
}

function categoryQuery(category: CategoryId): Query {
  switch (category) {
    case 'video-terbesar':
      return new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.VIDEO)
        .orderBy({ key: AssetField.DURATION, ascending: false })
        .limit(CANDIDATE_LIMIT);
    case 'screenshot':
      return new Query()
        .contains(AssetField.MEDIA_SUBTYPES, MediaSubtype.SCREENSHOT)
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT);
    case 'foto-terlama':
      return new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
        .orderBy({ key: AssetField.CREATION_TIME, ascending: true })
        .limit(CANDIDATE_LIMIT);
    case 'semua-media':
      return new Query()
        .within(AssetField.MEDIA_TYPE, [MediaType.IMAGE, MediaType.VIDEO])
        .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
        .limit(CANDIDATE_LIMIT);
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
  now = Date.now(),
): Promise<MediaItem[]> {
  const metadata = await categoryQuery(category).exeForMetadata();
  const candidates = metadata
    .map(toMediaItem)
    .filter((item): item is MediaItem => item != null)
    .filter((item) => !isExcludedFromSession(decisions.get(item.id), now));

  if (category === 'video-terbesar') {
    const toCheck = candidates.slice(0, VIDEO_SIZE_CHECK_LIMIT);
    const checked = await mapWithConcurrency(toCheck, 3, resolveItemSize);
    const rest = candidates.slice(VIDEO_SIZE_CHECK_LIMIT);
    return [...checked, ...rest]
      .sort((a, b) => (b.sizeBytes ?? -1) - (a.sizeBytes ?? -1))
      .slice(0, SESSION_LIMIT);
  }

  return candidates.slice(0, SESSION_LIMIT);
}

export async function resolveVideoUri(item: MediaItem): Promise<string> {
  return new Asset(item.id).getUri();
}

export async function deleteItems(items: MediaItem[]): Promise<void> {
  await Asset.delete(items.map((item) => new Asset(item.id)));
}
