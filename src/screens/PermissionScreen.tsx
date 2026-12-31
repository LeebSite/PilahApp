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
          <Text style={[styles.brand, { color: theme.isDark ? theme.keep : theme.primary }]}>Pilah</Text>
        </View>

        <View>
          <Text style={[styles.title, { color: theme.text }]}>
            Pilah galeri dengan kendalimu
          </Text>
          <Text style={[styles.body, { color: theme.textMuted }]}>
            Geser ke kanan untuk menyimpan atau ke kiri untuk menandai buang. Semua pilihan buang
            masuk keranjang dan ditinjau sebelum kamu menghapusnya.
          </Text>
        </View>

        <View
          style={[
            styles.trustList,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.row}>
            <Ionicons
              name="phone-portrait-outline"
              size={20}
              color={theme.isDark ? theme.keep : theme.primary}
            />
            <Text style={[styles.rowText, { color: theme.textMuted }]}>
              Semua proses berjalan di iPhone kamu. Foto tidak diunggah ke mana pun.
            </Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="trash-outline" size={20} color={theme.trash} />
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
    paddingHorizontal: 16,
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
  title: {
    fontFamily: fonts.displaySemi,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  trustList: {
    gap: 20,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
  },
  row: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  rowText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, paddingTop: 1 },
  actions: { gap: 12 },
  note: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
});
