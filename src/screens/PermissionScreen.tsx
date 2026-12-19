import { Ionicons } from '@expo/vector-icons';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GhostButton, PrimaryButton } from '../components/ui';
import type { PermissionState } from '../services/media';
import { fonts, useTheme } from '../theme';

export function PermissionScreen({
  permission,
  busy,
  onRequest,
  onLimitedPicker,
  onContinueLimited,
}: {
  permission: PermissionState;
  busy: boolean;
  onRequest: () => void;
  onLimitedPicker: () => void;
  onContinueLimited: () => void;
}) {
  const theme = useTheme();
  const denied = permission.accessPrivileges === 'none' && !permission.canAskAgain;
  const limited = permission.accessPrivileges === 'limited';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logoMark}
            accessibilityLabel="Logo Pilah"
          />
          <Text style={[styles.brand, { color: theme.primary }]}>Pilah</Text>
        </View>

        <View style={styles.stackWrap} accessibilityElementsHidden>
          <View
            style={[
              styles.stackBack,
              { backgroundColor: theme.surfaceContainer, borderColor: theme.border },
            ]}
          />
          <View
            style={[
              styles.stackFront,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="image-outline" size={56} color={theme.secondary} />
            <View style={[styles.stamp, { borderColor: theme.keep, backgroundColor: theme.surface }]}>
              <Text style={[styles.stampText, { color: theme.keep }]}>SIMPAN</Text>
            </View>
          </View>
        </View>

        <View>
          <Text style={[styles.title, { color: theme.text }]}>
            Bersihkan galeri, satu swipe sekali jalan
          </Text>
          <Text style={[styles.body, { color: theme.textMuted }]}>
            Geser ke kanan untuk menyimpan, geser ke kiri untuk menandai buang. Semua item yang
            ditandai akan dikumpulkan untuk ditinjau sebelum dihapus.
          </Text>
        </View>

        <View style={styles.trustList}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: theme.primaryContainer }]}>
              <Ionicons name="phone-portrait-outline" size={18} color={theme.primary} />
            </View>
            <Text style={[styles.rowText, { color: theme.textMuted }]}>
              Semua proses berjalan di iPhone kamu. Foto tidak diunggah ke mana pun.
            </Text>
          </View>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: theme.primaryContainer }]}>
              <Ionicons name="trash-outline" size={18} color={theme.primary} />
            </View>
            <Text style={[styles.rowText, { color: theme.textMuted }]}>
              Tidak ada foto yang dihapus hanya karena swipe.
            </Text>
          </View>
        </View>

        {limited ? (
          <View style={styles.actions}>
            <Text style={[styles.note, { color: theme.textMuted }]}>
              Kamu memberi akses terbatas, jadi Pilah hanya melihat foto dan video yang kamu
              pilih. Kamu bisa menambah pilihan atau melanjutkan dengan yang ada.
            </Text>
            <PrimaryButton
              label="Lanjutkan dengan akses terbatas"
              icon="arrow-forward"
              onPress={onContinueLimited}
            />
            <GhostButton label="Pilih foto lain" icon="add-circle-outline" onPress={onLimitedPicker} />
          </View>
        ) : denied ? (
          <View style={styles.actions}>
            <Text style={[styles.note, { color: theme.textMuted }]}>
              Akses galeri sedang ditolak. Buka Pengaturan iOS, masuk ke Pilah, lalu izinkan akses
              foto agar aplikasi bisa menampilkan galeri kamu.
            </Text>
            <PrimaryButton
              label="Buka Pengaturan"
              icon="settings-outline"
              onPress={() => void Linking.openSettings()}
            />
          </View>
        ) : (
          <PrimaryButton
            label={busy ? 'Meminta izin...' : 'Izinkan akses galeri'}
            onPress={onRequest}
            disabled={busy}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 28,
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  brand: { fontFamily: fonts.bodySemi, fontSize: 18, letterSpacing: -0.1 },
  stackWrap: { height: 192, alignItems: 'center', justifyContent: 'center' },
  stackBack: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 20,
    borderWidth: 1,
    transform: [{ rotate: '-6deg' }, { translateX: 16 }, { translateY: 4 }],
  },
  stackFront: {
    width: 176,
    height: 176,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '2deg' }],
  },
  stamp: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    transform: [{ rotate: '-12deg' }],
  },
  stampText: { fontFamily: fonts.bodySemi, fontSize: 12, letterSpacing: 0.6 },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  trustList: { gap: 20 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 18, paddingTop: 2 },
  actions: { gap: 12 },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
});
