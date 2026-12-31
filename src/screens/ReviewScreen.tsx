import { Ionicons } from '@expo/vector-icons';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GhostButton, PrimaryButton, StateView } from '../components/ui';
import { formatBytes, formatDuration, totalKnownBytes } from '../lib/format';
import { resolveMediaUri } from '../lib/mediaUri';
import { fonts, typeScale, useTheme } from '../theme';
import type { MediaItem } from '../types';

export function ReviewScreen({
  items,
  busy,
  message,
  onRemove,
  onDelete,
  onBack,
}: {
  items: MediaItem[];
  busy: boolean;
  message: string | null;
  onRemove: (item: MediaItem) => void;
  onDelete: () => void;
  onBack: () => void;
}) {
  const theme = useTheme();
  const { total, unknownCount } = totalKnownBytes(items);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack}
          style={({ pressed }) => [
            styles.headerButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <Ionicons name="chevron-back" size={28} color={theme.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text }]}>Keranjang peninjauan</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            {items.length} item ditandai buang
          </Text>
        </View>
      </View>

      {items.length === 0 ? (
        <StateView
          icon="trash-outline"
          title="Keranjang kosong"
          message={message ?? 'Belum ada foto atau video yang ditandai buang. Mulai sesi bersih-bersih dari dashboard.'}>
          <PrimaryButton label="Kembali ke dashboard" icon="home-outline" onPress={onBack} />
        </StateView>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            numColumns={3}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={styles.gridRow}
            ListHeaderComponent={
              <View
                style={[
                  styles.summary,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <Text style={[styles.total, { color: theme.text }]}>
                  {formatBytes(total)}
                </Text>
                <Text style={[styles.totalLabel, { color: theme.textMuted }]}>
                  total di keranjang, belum dihapus
                  {unknownCount > 0 ? ` · ${unknownCount} item belum terhitung` : ''}
                </Text>
                <Text style={[styles.note, { color: theme.textMuted }]}>
                  Ketuk tanda silang untuk membatalkan pilihan.
                </Text>
                {message ? (
                  <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
                ) : null}
              </View>
            }
            renderItem={({ item }) => (
              <View style={[styles.cell, { backgroundColor: theme.surfaceMuted }]}>
                <Image
                  source={{ uri: resolveMediaUri(item.id) }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                  accessibilityLabel={`Pratinjau ${item.filename ?? 'media'}`}
                />
                {item.mediaType === 'video' ? (
                  <View style={styles.videoBadge}>
                    <Text style={styles.videoBadgeText}>{formatDuration(item.duration)}</Text>
                  </View>
                ) : null}
                <View style={styles.sizeBadge}>
                  <Text style={styles.sizeBadgeText}>
                    {item.sizeBytes != null
                      ? formatBytes(item.sizeBytes)
                      : item.isInCloud
                        ? 'iCloud'
                        : '...'}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Batalkan pilihan ${item.filename ?? 'item ini'}`}
                  onPress={() => onRemove(item)}
                  hitSlop={8}
                  style={({ pressed }) => [styles.removeButton, { opacity: pressed ? 0.75 : 1 }]}>
                  <Ionicons name="close" size={15} color="#FFFFFF" />
                </Pressable>
              </View>
            )}
          />

          <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
            <View style={[styles.warning, { backgroundColor: theme.warningBackground, borderColor: theme.border }]}>
              <Ionicons name="information-circle-outline" size={18} color={theme.warningText} />
              <Text style={[styles.warningText, { color: theme.warningText }]}>
                Item masuk Recently Deleted selama 30 hari. Jika iCloud Photos aktif, penghapusan
                berlaku juga di perangkat lain.
              </Text>
            </View>
            <PrimaryButton
              label={busy ? 'Menunggu konfirmasi iOS...' : `Hapus ${items.length} item`}
              icon="trash-outline"
              destructive
              disabled={busy}
              onPress={onDelete}
            />
            <GhostButton label="Nanti saja" onPress={onBack} disabled={busy} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  headerButton: { width: 44, height: 44, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  title: { fontFamily: fonts.displaySemi, ...typeScale.headline },
  subtitle: { fontFamily: fonts.body, ...typeScale.sub },
  grid: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  gridRow: { gap: 8 },
  summary: {
    gap: 2,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  total: {
    fontFamily: fonts.display,
    ...typeScale.display,
    fontVariant: ['tabular-nums'],
  },
  totalLabel: { fontFamily: fonts.body, ...typeScale.sub },
  note: { fontFamily: fonts.body, ...typeScale.sub, marginTop: 4 },
  message: { fontFamily: fonts.bodySemi, ...typeScale.sub },
  cell: { flex: 1, aspectRatio: 1, borderRadius: 16, overflow: 'hidden' },
  videoBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  videoBadgeText: { fontFamily: fonts.mono, color: '#FFFFFF', fontSize: 12, lineHeight: 16 },
  sizeBadge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sizeBadgeText: { fontFamily: fonts.mono, color: '#FFFFFF', fontSize: 12, lineHeight: 16 },
  removeButton: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  footer: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, gap: 10 },
  warning: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  warningText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});
