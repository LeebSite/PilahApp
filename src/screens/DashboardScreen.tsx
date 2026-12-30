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
  }[] = [
    {
      id: 'hasil-kamera',
      title: 'Hasil kamera',
      subtitle: 'Jepretan kamera, dugaan dari metadata',
      icon: 'camera-outline',
      count: `${formatCount(storage.remainingCameraCount)} belum · ${formatCount(storage.cameraCount)} item`,
    },
    {
      id: 'video-terbesar',
      title: 'Video terbesar',
      subtitle: 'Paling cepat membebaskan ruang',
      icon: 'videocam-outline',
      count: `${formatCount(storage.remainingVideoCount)} belum · ${formatCount(storage.videoCount)} video`,
    },
    {
      id: 'screenshot',
      title: 'Screenshot',
      subtitle: 'Tangkapan layar terbaru dulu',
      icon: 'phone-portrait-outline',
      count: `${formatCount(storage.remainingScreenshotCount)} belum · ${formatCount(storage.screenshotCount)} item`,
    },
    {
      id: 'foto-terlama',
      title: 'Foto terlama',
      subtitle: 'Mulai dari yang paling lama',
      icon: 'time-outline',
      count: `${formatCount(storage.remainingPhotoCount)} belum · ${formatCount(storage.photoCount)} foto`,
    },
    {
      id: 'rekaman-layar',
      title: 'Rekaman layar',
      subtitle: 'Video rekaman layar dari iOS',
      icon: 'recording-outline',
      count: `${formatCount(storage.remainingScreenRecordingCount)} belum · ${formatCount(storage.screenRecordingCount)} video`,
    },
    {
      id: 'media-whatsapp',
      title: 'Media WhatsApp',
      subtitle: 'Dari album WhatsApp di galeri',
      icon: 'chatbubbles-outline',
      count: storage.whatsAppCount == null ? 'Album tidak ditemukan' : `${formatCount(storage.whatsAppCount)} item di album`,
    },
    {
      id: 'unduhan',
      title: 'Unduhan dan simpan',
      subtitle: 'Dari album unduhan atau aplikasi lain',
      icon: 'download-outline',
      count: storage.downloadCount == null ? 'Album tidak ditemukan' : `${formatCount(storage.downloadCount)} item di album`,
    },
    {
      id: 'gambar-kecil',
      title: 'Gambar kecil',
      subtitle: 'Resolusi kecil, sering meme atau kiriman',
      icon: 'image-outline',
      count: `${formatCount(storage.remainingSmallImageCount)} belum · ${formatCount(storage.smallImageCount)} gambar`,
    },
    {
      id: 'video-panjang',
      title: 'Video panjang',
      subtitle: 'Durasi 5 menit atau lebih',
      icon: 'film-outline',
      count: `${formatCount(storage.remainingLongVideoCount)} belum · ${formatCount(storage.longVideoCount)} video`,
    },
    {
      id: 'semua-media',
      title: 'Semua media',
      subtitle: 'Foto dan video terbaru',
      icon: 'images-outline',
      count: `${formatCount(storage.remainingPhotoCount + storage.remainingVideoCount)} belum · ${formatCount(storage.photoCount + storage.videoCount)} item`,
    },
  ];

  const gaugeDots = Array.from({ length: 25 }, (_, index) => {
    const angle = Math.PI - (index / 24) * Math.PI;
    return {
      left: 130 + Math.cos(angle) * 112,
      top: 112 - Math.sin(angle) * 100,
      filled: index / 24 <= usedRatio,
    };
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { borderBottomColor: theme.border }]}>
          <View style={styles.heroHeader}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoMark}
              accessibilityLabel="Logo Pilah"
            />
            <View style={styles.heroTitleWrap}>
              <Text style={[styles.title, { color: theme.heroText }]}>Pilah</Text>
              <Text style={[styles.subtitle, { color: theme.heroMuted }]}>
                Bereskan galeri dengan keputusanmu.
              </Text>
            </View>
            <View
              style={styles.offlineNote}
              accessibilityLabel="Mode offline aktif, foto tidak diunggah">
              <Ionicons name="cloud-offline-outline" size={16} color={theme.textMuted} />
              <Text style={[styles.offlineText, { color: theme.textMuted }]}>Offline</Text>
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
                borderColor: theme.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <Ionicons name="trash-outline" size={22} color={theme.trash} />
            <View style={styles.trashTextWrap}>
              <Text style={[styles.trashTitle, { color: theme.text }]}>
                {trashCount} item di keranjang
              </Text>
              <Text style={[styles.trashSubtitle, { color: theme.textMuted }]}>
                Belum dihapus. Tinjau dulu sebelum menghapus.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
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
                    active
                      ? { backgroundColor: theme.surface, borderColor: theme.border }
                      : null,
                  ]}>
                  <Text
                    style={[
                      styles.modeLabel,
                      { color: active ? theme.text : theme.textMuted },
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
          {categories.map((category, index) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={`Mulai sesi ${category.title}, ${category.count}`}
              onPress={() => onSelectCategory(category.id)}
              style={({ pressed }) => [
                index === 0 ? styles.categoryFirst : styles.categoryRow,
                index > 0 ? { borderTopWidth: 1, borderTopColor: theme.border } : null,
                { opacity: pressed ? 0.8 : 1 },
              ]}>
              <Ionicons
                name={category.icon}
                size={22}
                color={index === 0 ? theme.primary : theme.textMuted}
              />
              <View style={styles.categoryText}>
                <Text style={[styles.categoryTitle, { color: theme.text }]}>
                  {category.title}
                </Text>
                <Text style={[styles.categorySubtitle, { color: theme.textMuted }]}>
                  {category.subtitle}
                </Text>
              </View>
              <Text
                numberOfLines={2}
                style={[styles.countText, { color: theme.textMuted }]}>
                {category.count}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pindai duplikat dan foto mirip"
            onPress={onOpenDuplicates}
            style={({ pressed }) => [
              styles.categoryRow,
              {
                borderTopWidth: 1,
                borderTopColor: theme.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <Ionicons name="copy-outline" size={22} color={theme.textMuted} />
            <View style={styles.categoryText}>
              <Text style={[styles.categoryTitle, { color: theme.text }]}>Duplikat dan mirip</Text>
              <Text style={[styles.categorySubtitle, { color: theme.textMuted }]}>
                Foto sama persis dan jepretan beruntun
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
          </Pressable>
        </View>

        {stats ? (
          <View style={[styles.statsCard, { borderTopColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Hasil bersih-bersihmu</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, styles.freedValue, { color: theme.primary }]}>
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
  hero: { paddingBottom: 18, borderBottomWidth: StyleSheet.hairlineWidth, gap: 12 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: { width: 44, height: 44, borderRadius: 12 },
  heroTitleWrap: { flex: 1 },
  title: { fontFamily: fonts.display, ...typeScale.headline, letterSpacing: -0.3 },
  subtitle: { fontFamily: fonts.body, ...typeScale.sub, marginTop: 2 },
  offlineNote: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  offlineText: { fontFamily: fonts.bodySemi, ...typeScale.caption },
  gauge: { height: 154, alignSelf: 'center', width: 280 },
  gaugeDot: { position: 'absolute', width: 7, height: 7, borderRadius: 4 },
  gaugeCenter: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  storageValue: {
    fontFamily: fonts.display,
    ...typeScale.display,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  storageTotal: { fontFamily: fonts.body, ...typeScale.sub },
  storageNote: { fontFamily: fonts.body, ...typeScale.caption, textAlign: 'center' },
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
  trashTitle: { fontFamily: fonts.bodySemi, ...typeScale.body },
  trashSubtitle: { fontFamily: fonts.body, ...typeScale.sub },
  section: { gap: 4 },
  sectionTitle: { fontFamily: fonts.bodySemi, ...typeScale.title, marginBottom: 8 },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
    marginBottom: 8,
  },
  modeOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  modeLabel: { fontFamily: fonts.bodySemi, ...typeScale.sub },
  modeNote: { fontFamily: fonts.body, ...typeScale.sub, marginBottom: 12 },
  categoryFirst: {
    minHeight: 72,
    borderTopWidth: 1,
    borderTopColor: 'transparent',
    paddingHorizontal: 2,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryRow: {
    minHeight: 68,
    paddingHorizontal: 2,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryText: { flex: 1 },
  categoryTitle: { fontFamily: fonts.bodySemi, ...typeScale.body },
  categorySubtitle: { fontFamily: fonts.body, ...typeScale.caption },
  countText: {
    maxWidth: 128,
    textAlign: 'right',
    fontFamily: fonts.mono,
    ...typeScale.caption,
    fontVariant: ['tabular-nums'],
  },
  statsCard: { borderTopWidth: 1, paddingTop: 18, gap: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  statBox: { flexBasis: '45%', flexGrow: 1, gap: 2 },
  statValue: {
    fontFamily: fonts.displaySemi,
    fontSize: 24,
    lineHeight: 30,
    fontVariant: ['tabular-nums'],
  },
  freedValue: { fontFamily: fonts.display, ...typeScale.display },
  statLabel: { fontFamily: fonts.body, ...typeScale.sub },
  footerNote: { fontFamily: fonts.body, ...typeScale.sub },
});
