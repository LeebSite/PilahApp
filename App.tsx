import { InstrumentSans_400Regular, InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans';
import { RedHatText_600SemiBold, RedHatText_700Bold } from '@expo-google-fonts/red-hat-text';
import { SourceCodePro_500Medium } from '@expo-google-fonts/source-code-pro';
import { useFonts } from 'expo-font';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { GhostButton, StateView } from './src/components/ui';
import {
  countReviewDecisions,
  countTrash,
  loadDecisionRecords,
  loadStats,
  loadTrashItems,
  recordDeletions,
  removeDecision,
  removeDecisions,
  resetReviewDecisions,
  saveDecision,
  updateDecisionSize,
} from './src/db/decisionsDb';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { DuplicatesScreen } from './src/screens/DuplicatesScreen';
import type { DuplicateGroup } from './src/lib/duplicates';
import type { PilahStats } from './src/lib/stats';
import { PermissionScreen } from './src/screens/PermissionScreen';
import { ReviewScreen } from './src/screens/ReviewScreen';
import { SwipeScreen } from './src/screens/SwipeScreen';
import {
  checkPermission,
  deleteItems,
  loadDuplicateGroups,
  loadSessionItems,
  loadStorageInfo,
  openLimitedPicker,
  requestPermission,
  resolveAlbumTitle,
  resolveItemSize,
  type PermissionState,
} from './src/services/media';
import { useTheme } from './src/theme';
import type { CategoryId, Decision, MediaItem, SessionMode, StorageInfo } from './src/types';

const CATEGORY_TITLES: Record<CategoryId, string> = {
  'hasil-kamera': 'Hasil kamera',
  'video-terbesar': 'Video terbesar',
  screenshot: 'Screenshot',
  'foto-terlama': 'Foto terlama',
  'semua-media': 'Semua media',
  'rekaman-layar': 'Rekaman layar',
  'media-whatsapp': 'Media WhatsApp',
  unduhan: 'Unduhan dan simpan',
  'gambar-kecil': 'Gambar kecil',
  'video-panjang': 'Video panjang',
};

type Screen = 'dashboard' | 'swipe' | 'review' | 'duplicates';

export default function App() {
  const theme = useTheme();
  const [fontsLoaded] = useFonts({
    RedHatText_600SemiBold,
    RedHatText_700Bold,
    InstrumentSans_400Regular,
    InstrumentSans_600SemiBold,
    SourceCodePro_500Medium,
  });
  const [permission, setPermission] = useState<PermissionState | null>(null);
  const [permissionBusy, setPermissionBusy] = useState(false);
  const [continuedLimited, setContinuedLimited] = useState(false);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [trashItems, setTrashItems] = useState<MediaItem[]>([]);
  const [trashMessage, setTrashMessage] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionItems, setSessionItems] = useState<MediaItem[]>([]);
  const [sessionLoading, setSessionLoading] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [sessionMode, setSessionMode] = useState<SessionMode>('new');
  const [reviewDecisionCount, setReviewDecisionCount] = useState(0);
  const [stats, setStats] = useState<PilahStats | null>(null);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [duplicateScanned, setDuplicateScanned] = useState(0);
  const [duplicateTruncated, setDuplicateTruncated] = useState(false);
  const [duplicateProgress, setDuplicateProgress] = useState<string | null>(null);
  const enrichToken = useRef(0);

  const refreshDashboard = useCallback(async () => {
    setDashboardError(null);
    try {
      const [info, trash] = await Promise.all([
        loadStorageInfo(loadDecisionRecords()),
        Promise.resolve(loadTrashItems()),
      ]);
      setStorage(info);
      setTrashItems(trash);
      setReviewDecisionCount(countReviewDecisions());
      setStats(loadStats());
    } catch {
      setDashboardError(
        'Pilah tidak bisa membaca galeri saat ini. Periksa izin foto, lalu coba lagi.',
      );
    }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const state = await checkPermission();
        setPermission(state);
        if (state.granted && state.accessPrivileges === 'all') {
          await refreshDashboard();
        }
      } catch {
        setPermission({ granted: false, accessPrivileges: 'none', canAskAgain: true });
      }
    })();
  }, [refreshDashboard]);

  const enrichItems = useCallback(
    (items: MediaItem[], apply: (updated: MediaItem) => void) => {
      const token = ++enrichToken.current;
      void (async () => {
        for (const item of items) {
          if (enrichToken.current !== token) return;
          if (item.sizeBytes != null && item.albumTitle) continue;
          const sized = await resolveItemSize(item);
          const enriched = await resolveAlbumTitle(sized);
          if (enrichToken.current !== token) return;
          updateDecisionSize(enriched.id, enriched.sizeBytes, enriched.isInCloud);
          apply(enriched);
        }
      })();
    },
    [],
  );

  const handleRequestPermission = async () => {
    setPermissionBusy(true);
    try {
      const state = await requestPermission();
      setPermission(state);
      if (state.granted && state.accessPrivileges === 'all') {
        await refreshDashboard();
      }
    } catch {
      setPermission({ granted: false, accessPrivileges: 'none', canAskAgain: false });
    } finally {
      setPermissionBusy(false);
    }
  };

  const handleLimitedPicker = async () => {
    try {
      await openLimitedPicker();
      const state = await checkPermission();
      setPermission(state);
      if (state.granted) {
        setContinuedLimited(true);
        await refreshDashboard();
      }
    } catch {
      setDashboardError('Pemilih foto terbatas tidak bisa dibuka saat ini.');
    }
  };

  const handleContinueLimited = async () => {
    setContinuedLimited(true);
    await refreshDashboard();
  };

  const handleSelectCategory = async (category: CategoryId) => {
    setSessionLoading(CATEGORY_TITLES[category]);
    setSessionError(null);
    try {
      const items = await loadSessionItems(category, loadDecisionRecords(), sessionMode);
      setSessionTitle(
        sessionMode === 'review'
          ? `${CATEGORY_TITLES[category]} · Tinjau ulang`
          : CATEGORY_TITLES[category],
      );
      setSessionItems(items);
      setScreen('swipe');
      enrichItems(items, (updated) => {
        setSessionItems((previous) =>
          previous.map((item) => (item.id === updated.id ? updated : item)),
        );
        setTrashItems((previous) =>
          previous.map((item) => (item.id === updated.id ? updated : item)),
        );
      });
    } catch {
      setSessionError(
        'Sesi tidak bisa dimuat. Galeri mungkin berubah atau izin foto dicabut. Coba lagi dari dashboard.',
      );
    } finally {
      setSessionLoading(null);
    }
  };


  const handleOpenDuplicates = async () => {
    setDuplicateProgress('Memindai galeri untuk duplikat dan foto mirip.');
    setSessionError(null);
    try {
      const result = await loadDuplicateGroups(loadDecisionRecords(), setDuplicateProgress);
      setDuplicateGroups(result.groups);
      setDuplicateScanned(result.scannedCount);
      setDuplicateTruncated(result.truncated);
      setScreen('duplicates');
    } catch {
      setSessionError(
        'Pemindaian duplikat tidak selesai. Galeri mungkin berubah atau izin foto dicabut. Coba lagi dari dashboard.',
      );
    } finally {
      setDuplicateProgress(null);
    }
  };

  const handleMarkDuplicateGroup = (group: DuplicateGroup) => {
    for (const item of group.items) {
      handleDecision(item, item.id === group.suggestedKeepId ? 'keep' : 'trash');
    }
  };

  const handleResetDecisions = () => {
    Alert.alert(
      'Reset keputusan?',
      'Semua tanda Simpan dan Lewati dihapus, jadi itemnya muncul lagi sebagai belum ditinjau. Keranjang peninjauan dan foto aslimu tidak berubah.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetReviewDecisions();
            void refreshDashboard();
          },
        },
      ],
    );
  };

  const handleDecision = (item: MediaItem, decision: Decision) => {
    saveDecision(item, decision);
    setReviewDecisionCount(countReviewDecisions());
    if (decision === 'trash') {
      setTrashItems((previous) =>
        previous.some((entry) => entry.id === item.id) ? previous : [...previous, item],
      );
    }
  };

  const handleUndo = (item: MediaItem) => {
    removeDecision(item.id);
    setTrashItems((previous) => previous.filter((entry) => entry.id !== item.id));
  };

  const openTrash = () => {
    const items = loadTrashItems();
    setTrashItems(items);
    setTrashMessage(null);
    setScreen('review');
    enrichItems(items, (updated) => {
      setTrashItems((previous) =>
        previous.map((item) => (item.id === updated.id ? updated : item)),
      );
    });
  };

  const handleRemoveFromTrash = (item: MediaItem) => {
    removeDecision(item.id);
    setTrashItems((previous) => previous.filter((entry) => entry.id !== item.id));
    setTrashMessage('Pilihan dibatalkan. Item itu tidak jadi dihapus.');
  };

  const handleDelete = async () => {
    if (trashItems.length === 0 || deleteBusy) return;
    setDeleteBusy(true);
    setTrashMessage(null);
    try {
      await deleteItems(trashItems);
      recordDeletions(trashItems);
      removeDecisions(trashItems.map((item) => item.id));
      setTrashItems([]);
      setTrashMessage(
        'Item berhasil dipindahkan ke Recently Deleted. Kosongkan album itu dari aplikasi Photos agar ruangnya langsung lapang.',
      );
      await refreshDashboard();
    } catch {
      setTrashMessage(
        'Penghapusan tidak selesai, mungkin dibatalkan di dialog iOS. Semua item tetap aman di keranjang.',
      );
    } finally {
      setDeleteBusy(false);
    }
  };

  const showPermission =
    permission != null &&
    (!permission.granted ||
      (permission.accessPrivileges === 'limited' && !continuedLimited));

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
        {permission == null || !fontsLoaded ? (
          <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
            <StateView
              loading
              icon="images-outline"
              title="Menyiapkan Pilah"
              message="Memeriksa izin galeri."
            />
          </SafeAreaView>
        ) : showPermission ? (
          <PermissionScreen
            permission={permission}
            busy={permissionBusy}
            onRequest={handleRequestPermission}
            onLimitedPicker={handleLimitedPicker}
            onContinueLimited={handleContinueLimited}
          />
        ) : sessionLoading ? (
          <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
            <StateView
              loading
              icon="images-outline"
              title={`Menyiapkan sesi ${sessionLoading}`}
              message={
                sessionMode === 'review'
                  ? 'Mengambil item termasuk yang sudah Simpan atau Lewati, mulai dari keputusan paling lama.'
                  : 'Mengambil item yang belum pernah kamu putuskan, termasuk melewati 200 item pertama bila perlu.'
              }
            />
          </SafeAreaView>
        ) : duplicateProgress ? (
          <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
            <StateView
              loading
              icon="copy-outline"
              title="Memindai duplikat dan mirip"
              message={duplicateProgress}
            />
          </SafeAreaView>
        ) : sessionError ? (
          <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
            <StateView icon="alert-circle-outline" title="Sesi gagal dimuat" message={sessionError}>
              <GhostButton
                label="Kembali ke dashboard"
                icon="home-outline"
                onPress={() => setSessionError(null)}
              />
            </StateView>
          </SafeAreaView>
        ) : screen === 'swipe' ? (
          <SwipeScreen
            title={sessionTitle}
            items={sessionItems}
            onDecision={handleDecision}
            onUndo={handleUndo}
            onExit={() => {
              enrichToken.current += 1;
              setScreen('dashboard');
              void refreshDashboard();
            }}
            onOpenTrash={openTrash}
          />
        ) : screen === 'duplicates' ? (
          <DuplicatesScreen
            groups={duplicateGroups}
            scannedCount={duplicateScanned}
            truncated={duplicateTruncated}
            onMarkGroup={handleMarkDuplicateGroup}
            onOpenTrash={openTrash}
            onBack={() => {
              setScreen('dashboard');
              void refreshDashboard();
            }}
          />
        ) : screen === 'review' ? (
          <ReviewScreen
            items={trashItems}
            busy={deleteBusy}
            message={trashMessage}
            onRemove={handleRemoveFromTrash}
            onDelete={handleDelete}
            onBack={() => {
              setScreen('dashboard');
              void refreshDashboard();
            }}
          />
        ) : (
          <DashboardScreen
            storage={storage}
            stats={stats}
            trashCount={trashItems.length || countTrash()}
            limitedAccess={permission.accessPrivileges === 'limited'}
            error={dashboardError}
            onRetry={() => void refreshDashboard()}
            mode={sessionMode}
            reviewDecisionCount={reviewDecisionCount}
            onModeChange={setSessionMode}
            onSelectCategory={(category) => void handleSelectCategory(category)}
            onOpenDuplicates={() => void handleOpenDuplicates()}
            onOpenTrash={openTrash}
            onLimitedPicker={() => void handleLimitedPicker()}
            onResetDecisions={handleResetDecisions}
          />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
