import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GhostButton, StateView } from '../components/ui';
import { formatBytes } from '../lib/format';
import type { PilahStats } from '../lib/stats';
import { fonts, typeScale, useTheme } from '../theme';
import type { CategoryId, SessionMode, StorageInfo } from '../types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function DashboardScreen({
  storage,
  stats,
  trashCount,
  limitedAccess,
  error,
  onRetry,
  mode,
  reviewDecisionCount,
  onModeChange,
  onSelectCategory,
  onOpenDuplicates,
  onOpenTrash,
  onLimitedPicker,
  onResetDecisions,
}: {
  storage: StorageInfo | null;
  stats: PilahStats | null;
  trashCount: number;
  limitedAccess: boolean;
  error: string | null;
  mode: SessionMode;
  reviewDecisionCount: number;
  onRetry: () => void;
  onModeChange: (mode: SessionMode) => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenDuplicates: () => void;
  onOpenTrash: () => void;
  onLimitedPicker: () => void;
  onResetDecisions: () => void;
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
    tint: string;
  }[] = [
    {
      id: 'hasil-kamera',
      title: 'Hasil kamera',
      subtitle: 'Jepretan kamera, dugaan dari metadata',
      icon: 'camera-outline',
      count: `${formatCount(storage.remainingCameraCount)} belum · ${formatCount(storage.cameraCount)} item`,
      priority: true,
      tint: '#047857',
    },
    {
      id: 'video-terbesar',
      title: 'Video terbesar',
      subtitle: 'Paling cepat membebaskan ruang',
      icon: 'videocam-outline',
      tint: '#059669',
      count: `${formatCount(storage.remainingVideoCount)} belum · ${formatCount(storage.videoCount)} video`,
      priority: true,
    },
    {
      id: 'screenshot',
      title: 'Screenshot',
      subtitle: 'Tangkapan layar terbaru dulu',
      icon: 'phone-portrait-outline',
      tint: '#0F766E',
      count: `${formatCount(storage.remainingScreenshotCount)} belum · ${formatCount(storage.screenshotCount)} item`,
    },
    {
      id: 'foto-terlama',
      title: 'Foto terlama',
      subtitle: 'Mulai dari yang paling lama',
      icon: 'time-outline',
      tint: '#115E59',
      count: `${formatCount(storage.remainingPhotoCount)} belum · ${formatCount(storage.photoCount)} foto`,
    },
    {
      id: 'rekaman-layar',
      title: 'Rekaman layar',
      subtitle: 'Video rekaman layar dari iOS',
      icon: 'recording-outline',
      tint: '#14B8A6',
      count: `${formatCount(storage.remainingScreenRecordingCount)} belum · ${formatCount(storage.screenRecordingCount)} video`,
    },
    {
      id: 'media-whatsapp',
      title: 'Media WhatsApp',
      subtitle: 'Dari album WhatsApp di galeri',
      icon: 'chatbubbles-outline',
      tint: '#10B981',
      count: storage.whatsAppCount == null ? 'Album tidak ditemukan' : `${formatCount(storage.whatsAppCount)} item di album`,
    },
    {
      id: 'unduhan',
      title: 'Unduhan dan simpan',
      subtitle: 'Dari album unduhan atau aplikasi lain',
      icon: 'download-outline',
      tint: '#2F855A',
      count: storage.downloadCount == null ? 'Album tidak ditemukan' : `${formatCount(storage.downloadCount)} item di album`,
    },
    {
      id: 'gambar-kecil',
      title: 'Gambar kecil',
      subtitle: 'Resolusi kecil, sering meme atau kiriman',
      icon: 'image-outline',
      tint: '#65A30D',
      count: `${formatCount(storage.remainingSmallImageCount)} belum · ${formatCount(storage.smallImageCount)} gambar`,
    },
    {
      id: 'video-panjang',
      title: 'Video panjang',
      subtitle: 'Durasi 5 menit atau lebih',
      icon: 'film-outline',
      tint: '#0D9488',
      count: `${formatCount(storage.remainingLongVideoCount)} belum · ${formatCount(storage.longVideoCount)} video`,
    },
    {
      id: 'semua-media',
      title: 'Semua media',
      subtitle: 'Foto dan video terbaru',
      icon: 'images-outline',
      tint: '#3B6E8C',
      count: `${formatCount(storage.remainingPhotoCount + storage.remainingVideoCount)} belum · ${formatCount(storage.photoCount + storage.videoCount)} item`,
    },
  ];

  const gaugeDots = Array.from({ length: 25 }, (_, index) => {
    const angle = Math.PI - (index / 24) * Math.PI;
    return {
      left: 130 + Math.cos(angle) * 118,
      top: 118 - Math.sin(angle) * 108,
      filled: index / 24 <= usedRatio,
    };
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: theme.heroBackground }]}>
          <View style={styles.heroHeader}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoMark}
              accessibilityLabel="Logo Pilah"
            />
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

          <View
            style={styles.gauge}
            accessibilityLabel={`Terpakai ${formatBytes(usedBytes)} dari ${formatBytes(storage.totalBytes)}, tersisa ${formatBytes(storage.availableBytes)}`}>
            {gaugeDots.map((dot, index) => (
              <View
                key={index}
                style={[
                  styles.gaugeDot,
                  {
                    left: dot.left,
                    top: dot.top,
                    backgroundColor: dot.filled ? theme.primary : theme.surfaceContainer,
                  },
                ]}
              />
            ))}
            <View style={styles.gaugeCenter}>
              <Text style={[styles.storageValue, { color: theme.heroText }]}>
                {formatBytes(storage.availableBytes)}
              </Text>
              <Text style={[styles.storageTotal, { color: theme.heroMuted }]}>
                tersisa dari {formatBytes(storage.totalBytes)}
              </Text>
            </View>
          </View>
            <Text style={[styles.storageNote, { color: theme.heroMuted }]}>
              {formatCount(storage.photoCount)} foto · {formatCount(storage.videoCount)} video ·{' '}
              {formatCount(storage.remainingPhotoCount + storage.remainingVideoCount)} belum
              ditinjau{limitedAccess ? ' · akses terbatas' : ''}
            </Text>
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
          <View style={[styles.modeSwitch, { backgroundColor: theme.surfaceContainer }]}>
            {(
              [
                { id: 'new', label: 'Belum ditinjau' },
                { id: 'review', label: 'Tinjau ulang' },
              ] as const
            ).map((option) => {
              const active = mode === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Mode ${option.label}`}
                  onPress={() => onModeChange(option.id)}
                  style={[
                    styles.modeOption,
                    active ? { backgroundColor: theme.primary } : null,
                  ]}>
                  <Text
                    style={[
                      styles.modeLabel,
                      { color: active ? theme.onPrimary : theme.textMuted },
                    ]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.modeNote, { color: theme.textMuted }]}>
            {mode === 'review'
              ? 'Item yang sudah Simpan atau Lewati muncul lagi, keputusan lama bisa kamu ubah. Item di keranjang tetap tidak ditampilkan.'
              : 'Hanya item yang belum kamu putuskan. Simpan dan Buang tidak muncul lagi, Lewati kembali setelah 7 hari.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pindai duplikat dan foto mirip"
            onPress={onOpenDuplicates}
            style={({ pressed }) => [
              styles.categoryPriority,
              { backgroundColor: theme.primaryContainer, opacity: pressed ? 0.8 : 1 },
            ]}>
            <View style={[styles.categoryIcon, { backgroundColor: theme.primary }]}>
              <Ionicons name="copy-outline" size={20} color={theme.onPrimary} />
            </View>
            <View style={styles.categoryText}>
              <Text style={[styles.categoryTitle, { color: theme.onPrimaryContainer }]}>
                Duplikat dan mirip
              </Text>
              <Text style={[styles.categorySubtitle, { color: theme.textMuted }]}>
                Foto sama persis dan jepretan beruntun
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.onPrimaryContainer} />
          </Pressable>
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
                      ? category.tint
                      : theme.surfaceContainer,
                  },
                ]}>
                <Ionicons
                  name={category.icon}
                  size={20}
                  color={category.priority ? theme.onPrimary : category.tint}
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

        {stats ? (
          <View style={[styles.statsCard, { backgroundColor: theme.surfaceContainer }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Hasil bersih-bersihmu</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {formatBytes(stats.freedBytes)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                  sudah dibebaskan{stats.freedUnknownCount > 0 ? `, plus ${formatCount(stats.freedUnknownCount)} item belum terhitung` : ''}
                </Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {formatCount(stats.decidedCount)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                  item sudah dipilah, {formatCount(stats.deletedCount)} dihapus
                </Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {formatCount(storage.remainingPhotoCount + storage.remainingVideoCount)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>belum ditinjau</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {formatBytes(stats.trashKnownBytes)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                  di keranjang, {formatCount(stats.trashCount)} item
                  {stats.trashUnknownCount > 0 ? `, ${formatCount(stats.trashUnknownCount)} belum terhitung` : ''}
                </Text>
              </View>
            </View>
            <Text style={[styles.modeNote, { color: theme.textMuted }]}>
              Ruang benar-benar lapang setelah Recently Deleted dikosongkan dari aplikasi Photos.
            </Text>
          </View>
        ) : null}

        {reviewDecisionCount > 0 ? (
          <GhostButton
            label={`Reset ${formatCount(reviewDecisionCount)} keputusan Simpan dan Lewati`}
            icon="refresh-outline"
            onPress={onResetDecisions}
          />
        ) : null}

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
  logoMark: { width: 52, height: 52, borderRadius: 14 },
  heroTitleWrap: { flex: 1 },
  title: { fontFamily: fonts.display, ...typeScale.headline, letterSpacing: -0.3 },
  subtitle: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, marginTop: 4 },
  offlineBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gauge: { height: 150, alignSelf: 'center', width: 280 },
  gaugeDot: { position: 'absolute', width: 10, height: 10, borderRadius: 5 },
  gaugeCenter: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  storageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 10,
  },
  storageValue: { fontFamily: fonts.display, ...typeScale.display, letterSpacing: -0.5 },
  storageTotal: { fontFamily: fonts.body, fontSize: 13 },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginBottom: 12,
  },
  barFill: { height: '100%', borderRadius: 4 },
  storageNote: { fontFamily: fonts.body, ...typeScale.sub, textAlign: 'center' },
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
    ...typeScale.title,
    marginBottom: 8,
  },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    marginBottom: 8,
  },
  modeOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  modeLabel: { fontFamily: fonts.bodySemi, fontSize: 14 },
  modeNote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, marginBottom: 12 },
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
  categoryTitle: { fontFamily: fonts.bodySemi, ...typeScale.body },
  categorySubtitle: { fontFamily: fonts.body, ...typeScale.sub },
  countPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  countPillText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  countText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  statsCard: { borderRadius: 20, padding: 20, gap: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  statBox: { flexBasis: '45%', flexGrow: 1, gap: 2 },
  statValue: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30 },
  statLabel: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  footerNote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
});
