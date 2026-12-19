import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GhostButton, StateView } from '../components/ui';
import { formatBytes } from '../lib/format';
import { fonts, useTheme } from '../theme';
import type { CategoryId, StorageInfo } from '../types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function DashboardScreen({
  storage,
  trashCount,
  limitedAccess,
  error,
  onRetry,
  onSelectCategory,
  onOpenTrash,
  onLimitedPicker,
}: {
  storage: StorageInfo | null;
  trashCount: number;
  limitedAccess: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenTrash: () => void;
  onLimitedPicker: () => void;
}) {
  const theme = useTheme();

  if (error) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <StateView icon="alert-circle-outline" title="Galeri belum bisa dibaca" message={error}>
          <GhostButton label="Coba lagi" icon="refresh" onPress={onRetry} />
        </StateView>
      </SafeAreaView>
    );
  }

  if (!storage) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <StateView
          loading
          icon="images-outline"
          title="Membaca galeri"
          message="Menghitung foto, video, dan sisa storage. Sebentar saja."
        />
      </SafeAreaView>
    );
  }

  const usedBytes = Math.max(storage.totalBytes - storage.availableBytes, 0);
  const usedRatio = storage.totalBytes > 0 ? usedBytes / storage.totalBytes : 0;
  const formatCount = (value: number) => value.toLocaleString('id-ID');

  const categories: {
    id: CategoryId;
    title: string;
    subtitle: string;
    icon: IconName;
    count: string;
    priority?: boolean;
  }[] = [
    {
      id: 'video-terbesar',
      title: 'Video terbesar',
      subtitle: 'Paling cepat membebaskan ruang',
      icon: 'videocam-outline',
      count: `${formatCount(storage.videoCount)} video`,
      priority: true,
    },
    {
      id: 'screenshot',
      title: 'Screenshot',
      subtitle: 'Tangkapan layar terbaru dulu',
      icon: 'phone-portrait-outline',
      count: `${formatCount(storage.screenshotCount)} item`,
    },
    {
      id: 'foto-terlama',
      title: 'Foto terlama',
      subtitle: 'Mulai dari yang paling lama',
      icon: 'time-outline',
      count: `${formatCount(storage.photoCount)} foto`,
    },
    {
      id: 'semua-media',
      title: 'Semua media',
      subtitle: 'Foto dan video terbaru',
      icon: 'images-outline',
      count: `${formatCount(storage.photoCount + storage.videoCount)} item`,
    },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: theme.heroBackground }]}>
          <View style={styles.heroHeader}>
            <View style={styles.heroTitleWrap}>
              <Text style={[styles.title, { color: theme.heroText }]}>Pilah</Text>
              <Text style={[styles.subtitle, { color: theme.heroMuted }]}>
                Tinjau galeri, tandai yang tidak perlu, hapus sekaligus.
              </Text>
            </View>
            <View
              style={styles.offlineBadge}
              accessibilityLabel="Mode offline aktif, foto tidak diunggah">
              <Ionicons name="cloud-offline-outline" size={20} color={theme.pale} />
            </View>
          </View>

          <View>
            <View style={styles.storageHeader}>
              <Text style={[styles.storageValue, { color: theme.heroText }]}>
                {formatBytes(storage.availableBytes)} tersisa
              </Text>
              <Text style={[styles.storageTotal, { color: theme.heroMuted }]}>
                dari {formatBytes(storage.totalBytes)}
              </Text>
            </View>
            <View
              style={styles.barTrack}
              accessibilityLabel={`Terpakai ${formatBytes(usedBytes)} dari ${formatBytes(storage.totalBytes)}`}>
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: theme.accent,
                    width: `${Math.min(usedRatio * 100, 100)}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.storageNote, { color: theme.heroMuted }]}>
              {formatCount(storage.photoCount)} foto · {formatCount(storage.videoCount)} video
              {limitedAccess ? ' · akses terbatas' : ''}
            </Text>
          </View>
        </View>

        {trashCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Buka keranjang peninjauan, ${trashCount} item ditandai buang`}
            onPress={onOpenTrash}
            style={({ pressed }) => [
              styles.trashBanner,
              {
                backgroundColor: theme.skipContainer,
                borderColor: theme.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <Ionicons name="trash-outline" size={22} color={theme.skip} />
            <View style={styles.trashTextWrap}>
              <Text style={[styles.trashTitle, { color: theme.onSkipContainer }]}>
                {trashCount} item di keranjang
              </Text>
              <Text style={[styles.trashSubtitle, { color: theme.onSkipContainer }]}>
                Belum dihapus. Tinjau dulu sebelum menghapus.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.onSkipContainer} />
          </Pressable>
        ) : null}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Mulai sesi bersih-bersih</Text>
          {categories.map((category, index) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={`Mulai sesi ${category.title}, ${category.count}`}
              onPress={() => onSelectCategory(category.id)}
              style={({ pressed }) => [
                category.priority ? styles.categoryPriority : styles.categoryRow,
                category.priority
                  ? { backgroundColor: theme.primaryContainer }
                  : index > 1
                    ? { borderTopWidth: 1, borderTopColor: theme.border }
                    : null,
                { opacity: pressed ? 0.8 : 1 },
              ]}>
              <View
                style={[
                  styles.categoryIcon,
                  {
                    backgroundColor: category.priority
                      ? theme.primary
                      : theme.surfaceContainer,
                  },
                ]}>
                <Ionicons
                  name={category.icon}
                  size={20}
                  color={category.priority ? theme.onPrimary : theme.secondary}
                />
              </View>
              <View style={styles.categoryText}>
                <Text
                  style={[
                    styles.categoryTitle,
                    { color: category.priority ? theme.onPrimaryContainer : theme.text },
                  ]}>
                  {category.title}
                </Text>
                <Text style={[styles.categorySubtitle, { color: theme.textMuted }]}>
                  {category.subtitle}
                </Text>
              </View>
              {category.priority ? (
                <View style={[styles.countPill, { backgroundColor: theme.surface }]}>
                  <Text style={[styles.countPillText, { color: theme.onPrimaryContainer }]}>
                    {category.count}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.countText, { color: theme.textMuted }]}>{category.count}</Text>
              )}
              <Ionicons
                name="chevron-forward"
                size={18}
                color={category.priority ? theme.onPrimaryContainer : theme.textMuted}
              />
            </Pressable>
          ))}
        </View>

        {limitedAccess ? (
          <GhostButton
            label="Pilih foto lain untuk diakses"
            icon="add-circle-outline"
            onPress={onLimitedPicker}
          />
        ) : null}

        <Text style={[styles.footerNote, { color: theme.textMuted }]}>
          Setiap sesi maksimal 50 item. Pilah hanya mengelola galeri Photos, cache aplikasi lain
          tidak bisa dibersihkan dari sini.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 20 },
  hero: { borderRadius: 20, padding: 24, gap: 24 },
  heroHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  heroTitleWrap: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  subtitle: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, marginTop: 4 },
  offlineBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 10,
  },
  storageValue: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
  storageTotal: { fontFamily: fonts.body, fontSize: 13 },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginBottom: 12,
  },
  barFill: { height: '100%', borderRadius: 4 },
  storageNote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  trashBanner: {
    minHeight: 60,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trashTextWrap: { flex: 1 },
  trashTitle: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 22 },
  trashSubtitle: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  section: { gap: 4 },
  sectionTitle: {
    fontFamily: fonts.bodySemi,
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 8,
  },
  categoryPriority: {
    minHeight: 72,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 4,
  },
  categoryRow: {
    minHeight: 68,
    paddingHorizontal: 4,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: { flex: 1 },
  categoryTitle: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 22 },
  categorySubtitle: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  countPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  countPillText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  countText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  footerNote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
});
