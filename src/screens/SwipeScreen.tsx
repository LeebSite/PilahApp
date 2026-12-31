import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SwipeCard } from '../components/SwipeCard';
import { GhostButton, PrimaryButton, StateView } from '../components/ui';
import { formatBytes, totalKnownBytes } from '../lib/format';
import { fonts, typeScale, useTheme } from '../theme';
import type { Decision, MediaItem } from '../types';

export function SwipeScreen({
  title,
  items,
  onDecision,
  onUndo,
  onExit,
  onOpenTrash,
}: {
  title: string;
  items: MediaItem[];
  onDecision: (item: MediaItem, decision: Decision) => void;
  onUndo: (item: MediaItem) => void;
  onExit: () => void;
  onOpenTrash: () => void;
}) {
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<{ item: MediaItem; decision: Decision }[]>([]);

  const current = items[index];
  const marked = useMemo(
    () => history.filter((entry) => entry.decision === 'trash').map((entry) => entry.item),
    [history],
  );
  const markedTotal = totalKnownBytes(marked);

  const decide = (decision: Decision) => {
    if (!current) return;
    onDecision(current, decision);
    setHistory((previous) => [...previous, { item: current, decision }]);
    setIndex((previous) => previous + 1);
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onUndo(last.item);
    setHistory((previous) => previous.slice(0, -1));
    setIndex((previous) => Math.max(previous - 1, 0));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Keluar dari sesi"
          onPress={onExit}
          style={({ pressed }) => [
            styles.headerButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <Ionicons name="close" size={26} color={theme.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[styles.progress, { color: theme.textMuted }]}>
            {items.length === 0
              ? 'Tidak ada item'
              : `${Math.min(index + 1, items.length)} dari ${items.length}`}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: theme.surfaceContainer }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: theme.isDark ? theme.keep : theme.primary,
                  width: `${items.length === 0 ? 0 : (Math.min(index + 1, items.length) / items.length) * 100}%`,
                },
              ]}
            />
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Urungkan keputusan terakhir"
          accessibilityState={{ disabled: history.length === 0 }}
          disabled={history.length === 0}
          onPress={undo}
          style={({ pressed }) => [
            styles.headerButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: history.length === 0 ? 0.3 : pressed ? 0.7 : 1,
            },
          ]}>
          <Ionicons name="arrow-undo-outline" size={24} color={theme.text} />
        </Pressable>
      </View>

      {marked.length > 0 ? (
        <View
          style={[
            styles.markedSummary,
            { backgroundColor: theme.trashContainer, borderColor: theme.border },
          ]}
          accessibilityLiveRegion="polite">
          <Ionicons name="trash-outline" size={14} color={theme.trash} />
          <Text style={[styles.markedSummaryText, { color: theme.onTrashContainer }]}>
            {marked.length} di keranjang · {formatBytes(markedTotal.total)} terhitung
            {markedTotal.unknownCount > 0 ? ' + belum terhitung' : ''}
          </Text>
        </View>
      ) : null}

      {items.length === 0 ? (
        <StateView
          icon="checkmark-circle-outline"
          title="Tidak ada yang perlu ditinjau"
          message="Kategori ini kosong, atau semua itemnya sudah pernah kamu putuskan. Coba kategori lain.">
          <PrimaryButton label="Kembali ke dashboard" icon="home-outline" onPress={onExit} />
        </StateView>
      ) : !current ? (
        <StateView
          icon="checkmark-done-circle-outline"
          title="Sesi selesai"
          summaryValue={marked.length > 0 ? formatBytes(markedTotal.total) : undefined}
          summaryLabel={
            marked.length > 0
              ? `terhitung di keranjang · ${marked.length} item ditandai buang, belum dihapus${
                  markedTotal.unknownCount > 0
                    ? ` · ${markedTotal.unknownCount} belum terhitung`
                    : ''
                }`
              : undefined
          }
          message={
            marked.length > 0
              ? 'Tinjau pilihan ini di keranjang sebelum menghapus.'
              : 'Tidak ada item yang ditandai buang di sesi ini. Galeri kamu aman.'
          }>
          {marked.length > 0 ? (
            <PrimaryButton label="Tinjau keranjang" icon="trash-outline" onPress={onOpenTrash} />
          ) : null}
          <GhostButton label="Kembali ke dashboard" icon="home-outline" onPress={onExit} />
        </StateView>
      ) : (
        <>
          <View style={styles.cardWrap}>
            <SwipeCard key={current.id} item={current} nextItem={items[index + 1]} onDecision={decide} />
          </View>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tandai buang"
              onPress={() => decide('trash')}
              style={({ pressed }) => [
                styles.actionButton,
                { borderColor: theme.trash, backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 },
              ]}>
              <Ionicons name="trash-outline" size={22} color={theme.trash} />
              <Text style={[styles.actionText, { color: theme.trash }]}>Buang</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lewati, putuskan nanti"
              onPress={() => decide('skip')}
              style={({ pressed }) => [
                styles.actionButton,
                { borderColor: theme.border, backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 },
              ]}>
              <Ionicons name="arrow-up-outline" size={22} color={theme.skip} />
              <Text style={[styles.actionText, { color: theme.skip }]}>Lewati</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Simpan"
              onPress={() => decide('keep')}
              style={({ pressed }) => [
                styles.actionButton,
                { borderColor: theme.keep, backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 },
              ]}>
              <Ionicons name="folder-outline" size={22} color={theme.keep} />
              <Text style={[styles.actionText, { color: theme.keep }]}>Simpan</Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, alignItems: 'center' },
  title: { fontFamily: fonts.bodySemi, ...typeScale.title },
  progress: { fontFamily: fonts.bodySemi, ...typeScale.caption, textAlign: 'center' },
  progressTrack: { width: 112, height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%' },
  markedSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    minHeight: 32,
    alignSelf: 'center',
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 4,
  },
  markedSummaryText: { fontFamily: fonts.bodySemi, ...typeScale.caption },
  cardWrap: { flex: 1, paddingHorizontal: 20, paddingVertical: 12 },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  actionButton: {
    flex: 1,
    minHeight: 60,
    borderWidth: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: 4,
    paddingVertical: 10,
  },
  actionText: { fontFamily: fonts.bodySemi, ...typeScale.sub },
});
