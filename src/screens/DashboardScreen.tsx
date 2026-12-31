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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.hero,
            {
              backgroundColor: '#047857',
            },
          ]}>
          <View pointerEvents="none" style={[styles.heroGlow, styles.heroGlowTeal]} />
          <View pointerEvents="none" style={[styles.heroGlow, styles.heroGlowAmber]} />
          <View pointerEvents="none" style={[styles.heroGlow, styles.heroGlowLight]} />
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
            <View style={styles.accessChip}>
              <Ionicons
                name={limitedAccess ? 'images-outline' : 'checkmark-circle-outline'}
                size={14}
                color="#FFFFFF"
              />
              <Text style={[styles.accessText, { color: theme.heroText }]}>
                {limitedAccess ? 'Akses terbatas' : 'Galeri aktif'}
              </Text>
            </View>
          </View>

          <View style={styles.heroMetrics}>
            <View style={styles.heroMetric}>
              <Text style={[styles.metricLabel, { color: theme.heroMuted }]}>Sisa storage</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.storageValue, { color: theme.heroText }]}>
                {formatBytes(storage.availableBytes)}
              </Text>
              <Text style={[styles.metricHint, { color: theme.heroMuted }]}>
                dari {formatBytes(storage.totalBytes)}
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroMetric}>
              <Text style={[styles.metricLabel, { color: theme.heroMuted }]}>Bisa dibebaskan</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.reclaimValue, { color: theme.heroText }]}>
                {formatBytes(stats?.trashKnownBytes ?? 0)}
              </Text>
              <Text style={[styles.metricHint, { color: theme.heroMuted }]}>
                {formatCount(trashCount)} item di keranjang
              </Text>
            </View>
          </View>
          <View style={styles.heroChip}>
            <Ionicons name="images-outline" size={14} color="#FFFFFF" />
            <Text style={[styles.heroChipText, { color: theme.heroText }]}>
              {formatCount(storage.photoCount)} foto · {formatCount(storage.videoCount)} video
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
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <View style={[styles.trashIcon, { backgroundColor: theme.trashContainer }]}>
              <Ionicons name="trash-outline" size={22} color={theme.trash} />
            </View>
            <View style={styles.trashTextWrap}>
              <Text style={[styles.trashTitle, { color: theme.text }]}>Keranjang peninjauan</Text>
              <Text style={[styles.trashSubtitle, { color: theme.textMuted }]}>
                {trashCount} item · {formatBytes(stats?.trashKnownBytes ?? 0)} terhitung
                {stats?.trashUnknownCount ? ' · sebagian belum terhitung' : ''}
              </Text>
            </View>
            <View style={styles.reviewPill}>
              <Text style={styles.reviewPillText}>Tinjau</Text>
            </View>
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
          <View style={styles.categoryList}>
            {categories.map((category, index) => (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                accessibilityLabel={`Mulai sesi ${category.title}, ${category.count}`}
                onPress={() => onSelectCategory(category.id)}
                style={({ pressed }) => [
                  styles.categoryCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  { opacity: pressed ? 0.78 : 1 },
                ]}>
                <View
                  style={[
                    styles.categoryIcon,
                    {
                      backgroundColor: index === 0 ? theme.primaryContainer : theme.surfaceMuted,
                      borderColor: theme.border,
                    },
                  ]}>
                  <Ionicons
                    name={category.icon}
                    size={22}
                    color={index === 0 ? theme.primary : theme.textMuted}
                  />
                </View>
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
                styles.categoryCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
                { opacity: pressed ? 0.78 : 1 },
              ]}>
              <View
                style={[
                  styles.categoryIcon,
                  { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                ]}>
                <Ionicons name="copy-outline" size={22} color={theme.textMuted} />
              </View>
              <View style={styles.categoryText}>
                <Text style={[styles.categoryTitle, { color: theme.text }]}>Duplikat dan mirip</Text>
                <Text style={[styles.categorySubtitle, { color: theme.textMuted }]}>
                  Foto sama persis dan jepretan beruntun
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </Pressable>
          </View>
        </View>

        {stats ? (
          <View
            style={[
              styles.statsCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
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
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, gap: 12 },
  hero: {
    padding: 16,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    gap: 12,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    borderRadius: 999,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 32,
    shadowOpacity: 0.45,
  },
  heroGlowTeal: {
    width: 220,
    height: 220,
    top: -110,
    right: -72,
    backgroundColor: '#0D9488',
    opacity: 0.55,
    shadowColor: '#0D9488',
  },
  heroGlowAmber: {
    width: 180,
    height: 180,
    bottom: -112,
    right: -74,
    backgroundColor: '#F59E0B',
    opacity: 0.28,
    shadowColor: '#F59E0B',
  },
  heroGlowLight: {
    width: 160,
    height: 160,
    top: -100,
    left: -90,
    backgroundColor: '#FFFFFF',
    opacity: 0.06,
  },
  heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: { width: 44, height: 44, borderRadius: 12 },
  heroTitleWrap: { flex: 1 },
  title: { fontFamily: fonts.displaySemi, ...typeScale.headline, letterSpacing: -0.3 },
  subtitle: { fontFamily: fonts.body, ...typeScale.sub, marginTop: 2 },
  accessChip: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  accessText: { fontFamily: fonts.bodySemi, ...typeScale.caption },
  heroMetrics: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 },
  heroMetric: { flex: 1, gap: 2 },
  metricLabel: { fontFamily: fonts.bodySemi, ...typeScale.caption },
  storageValue: {
    fontFamily: fonts.displaySemi,
    ...typeScale.display,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  reclaimValue: {
    fontFamily: fonts.displaySemi,
    ...typeScale.headline,
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  metricHint: { fontFamily: fonts.body, ...typeScale.caption },
  heroDivider: { width: 1, height: 64, backgroundColor: 'rgba(255,255,255,0.22)' },
  heroChip: {
    alignSelf: 'flex-start',
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  heroChipText: { fontFamily: fonts.bodySemi, ...typeScale.caption },
  trashBanner: {
    minHeight: 76,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trashIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashTextWrap: { flex: 1 },
  trashTitle: { fontFamily: fonts.bodySemi, ...typeScale.title },
  trashSubtitle: { fontFamily: fonts.body, ...typeScale.caption },
  reviewPill: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#047857',
  },
  reviewPillText: { fontFamily: fonts.bodySemi, ...typeScale.sub, color: '#FFFFFF' },
  section: { gap: 12 },
  sectionTitle: { fontFamily: fonts.bodySemi, ...typeScale.title },
  modeSwitch: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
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
  modeNote: { fontFamily: fonts.body, ...typeScale.sub },
  categoryList: { gap: 12 },
  categoryCard: {
    minHeight: 82,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: { flex: 1 },
  categoryTitle: { fontFamily: fonts.bodySemi, ...typeScale.title },
  categorySubtitle: { fontFamily: fonts.body, ...typeScale.sub },
  countText: {
    maxWidth: 96,
    textAlign: 'right',
    fontFamily: fonts.mono,
    ...typeScale.caption,
    fontVariant: ['tabular-nums'],
  },
  statsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  statBox: { flexBasis: '45%', flexGrow: 1, gap: 2 },
  statValue: {
    fontFamily: fonts.displaySemi,
    fontSize: 26,
    lineHeight: 30,
    fontVariant: ['tabular-nums'],
  },
  freedValue: { fontFamily: fonts.displaySemi, ...typeScale.headline },
  statLabel: { fontFamily: fonts.body, ...typeScale.sub },
  footerNote: { fontFamily: fonts.body, ...typeScale.sub },
});
