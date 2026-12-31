import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GhostButton, PrimaryButton, StateView } from '../components/ui';
import type { DuplicateGroup } from '../lib/duplicates';
import { formatBytes, formatDate } from '../lib/format';
import { resolveMediaUri } from '../lib/mediaUri';
import { fonts, useTheme } from '../theme';
import type { MediaItem } from '../types';

export function DuplicatesScreen({
  groups,
  scannedCount,
  truncated,
  onMarkGroup,
  onOpenTrash,
  onBack,
}: {
  groups: DuplicateGroup[];
  scannedCount: number;
  truncated: boolean;
  onMarkGroup: (group: DuplicateGroup) => void;
  onOpenTrash: () => void;
  onBack: () => void;
}) {
  const theme = useTheme();
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const remaining = groups.filter((group) => !doneIds.has(group.id));
  const totalReclaimable = remaining.reduce(
    (sum, group) => sum + group.reclaimableBytes,
    0,
  );

  const mark = (group: DuplicateGroup) => {
    onMarkGroup(group);
    setDoneIds((previous) => new Set(previous).add(group.id));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali ke dashboard"
            onPress={onBack}
            style={[
              styles.backButton,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: theme.text }]}>Duplikat dan mirip</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              {scannedCount.toLocaleString('id-ID')} foto terbaru dipindai
              {truncated ? ', foto yang lebih lama belum ikut' : ''}. Yang ditandai masuk
              keranjang peninjauan dulu, belum dihapus.
            </Text>
          </View>
        </View>

        {groups.length === 0 ? (
          <StateView
            icon="checkmark-circle-outline"
            title="Tidak ada duplikat ditemukan"
            message="Foto terbaru yang dipindai tidak ada yang persis sama atau berjepret beruntun dengan dimensi sama."
          >
            <GhostButton label="Kembali ke dashboard" icon="home-outline" onPress={onBack} />
          </StateView>
        ) : remaining.length === 0 ? (
          <StateView
            icon="checkmark-circle-outline"
            title="Semua kelompok sudah ditandai"
            message="Sisanya menunggu di keranjang peninjauan. Tinjau dulu sebelum menghapus sekaligus."
          >
            <PrimaryButton label="Buka keranjang" icon="trash-outline" onPress={onOpenTrash} />
            <GhostButton label="Kembali ke dashboard" icon="home-outline" onPress={onBack} />
          </StateView>
        ) : (
          <>
            <View
              style={[
                styles.summary,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <Text style={[styles.summaryValue, { color: theme.text }]}>
                {formatBytes(totalReclaimable)}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>
                potensi ruang dari {remaining.length} kelompok tersisa
                {remaining.some((group) => group.unknownSizeCount > 0)
                  ? ' · sebagian ukuran belum terhitung'
                  : ''}
              </Text>
            </View>
            {remaining.map((group) => (
              <DuplicateGroupCard key={group.id} group={group} onMark={() => mark(group)} />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DuplicateGroupCard({
  group,
  onMark,
}: {
  group: DuplicateGroup;
  onMark: () => void;
}) {
  const theme = useTheme();
  const othersCount = group.items.length - 1;
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.kindBadge, { backgroundColor: theme.surfaceMuted }]}>
          <Text
            style={[
              styles.kindText,
              { color: theme.textMuted },
            ]}>
            {group.kind === 'exact' ? 'Duplikat persis' : 'Mirip, jepretan beruntun'}
          </Text>
        </View>
        <Text style={[styles.cardMeta, { color: theme.textMuted }]}>
          {group.items.length} foto · lega {formatBytes(group.reclaimableBytes)}
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
        {group.items.map((item) => (
          <Thumb key={item.id} item={item} suggested={item.id === group.suggestedKeepId} />
        ))}
      </ScrollView>

      <Text style={[styles.cardNote, { color: theme.textMuted }]}>
        {group.kind === 'exact'
          ? 'Isi file terbukti sama. Satu yang ditandai Simpan dipertahankan.'
          : 'Dugaan dari waktu jepret dan dimensi yang sama. Periksa pratinjaunya dulu, yang ditandai Simpan adalah yang terbesar.'}
      </Text>
      <PrimaryButton
        label={`Tandai ${othersCount} foto lain ke keranjang`}
        icon="trash-outline"
        destructive
        onPress={onMark}
      />
    </View>
  );
}

function Thumb({ item, suggested }: { item: MediaItem; suggested: boolean }) {
  const theme = useTheme();
  return (
    <View style={styles.thumbWrap}>
      <Image source={{ uri: resolveMediaUri(item.id) }} style={styles.thumb} resizeMode="cover" />
      {suggested ? (
        <View style={[styles.keepBadge, { backgroundColor: theme.keepContainer }]}>
          <Ionicons name="checkmark" size={12} color={theme.keep} />
          <Text style={[styles.keepText, { color: theme.keep }]}>Simpan</Text>
        </View>
      ) : null}
      <Text style={[styles.thumbMeta, { color: theme.textMuted }]} numberOfLines={1}>
        {item.sizeBytes != null ? formatBytes(item.sizeBytes) : 'Di iCloud'}
      </Text>
      <Text style={[styles.thumbMeta, { color: theme.textMuted }]} numberOfLines={1}>
        {formatDate(item.creationTime)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -12,
  },
  headerText: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.displaySemi, fontSize: 26, lineHeight: 30 },
  subtitle: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  summary: {
    gap: 2,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  summaryValue: {
    fontFamily: fonts.display,
    fontSize: 40,
    lineHeight: 44,
    fontVariant: ['tabular-nums'],
  },
  summaryLabel: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 12 },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  kindBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  kindText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  cardMeta: { fontFamily: fonts.mono, fontSize: 12, fontVariant: ['tabular-nums'] },
  thumbs: { gap: 10, paddingRight: 4 },
  thumbWrap: { width: 96, gap: 4 },
  thumb: { width: 96, height: 96, borderRadius: 16, backgroundColor: '#00000022' },
  keepBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  keepText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  thumbMeta: { fontFamily: fonts.mono, fontSize: 12 },
  cardNote: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});
