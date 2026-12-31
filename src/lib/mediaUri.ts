export function resolveMediaUri(mediaId: string): string {
  return mediaId.includes('://') ? mediaId : `ph://${mediaId}`;
}
