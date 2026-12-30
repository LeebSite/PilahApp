import { Ionicons } from '@expo/vector-icons';
import { useEvent } from 'expo';
import * as Haptics from 'expo-haptics';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { formatBytes, formatDate, formatDuration } from '../lib/format';
import { resolveVideoFileUri, resolveVideoUri } from '../services/media';
import { fonts, useTheme } from '../theme';
import type { Decision, MediaItem } from '../types';

const SWIPE_THRESHOLD = 110;

function VideoPreview({ uri, onError }: { uri: string; onError: () => void }) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = true;
    instance.play();
  });
  const { status, error } = useEvent(player, 'statusChange', {
    status: player.status,
    error: undefined,
  });

  useEffect(() => {
    if (status === 'readyToPlay') {
      player.play();
    } else if (status === 'error') {
      onError();
    }
  }, [status, error, onError, player]);

  return (
    <>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls
      />
      {status === 'loading' || status === 'idle' ? (
        <View style={styles.videoLoading} pointerEvents="none">
          <ActivityIndicator color="#FFFFFF" size="large" />
        </View>
      ) : null}
    </>
  );
}

export function SwipeCard({
  item,
  nextItem,
  onDecision,
}: {
  item: MediaItem;
  nextItem?: MediaItem;
  onDecision: (decision: Decision) => void;
}) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  const decide = (decision: Decision) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDecision(decision);
  };

  const pan = Gesture.Pan()
    .enabled(!videoUri)
    .activeOffsetX([-12, 12])
    .activeOffsetY([-12, 12])
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const { translationX: x, translationY: y } = event;
      if (Math.abs(x) >= SWIPE_THRESHOLD && Math.abs(x) >= Math.abs(y)) {
        const decision: Decision = x > 0 ? 'keep' : 'trash';
        translateX.value = withTiming(Math.sign(x) * width * 1.2, { duration: 180 }, () => {
          runOnJS(decide)(decision);
        });
      } else if (y <= -SWIPE_THRESHOLD && Math.abs(y) > Math.abs(x)) {
        translateY.value = withTiming(-width, { duration: 180 }, () => {
          runOnJS(decide)('skip');
        });
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${interpolate(translateX.value, [-width, width], [-7, 7])}deg` },
    ],
  }));

  const keepLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [24, SWIPE_THRESHOLD], [0, 1]),
  }));
  const trashLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -24], [1, 0]),
  }));
  const skipLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [-SWIPE_THRESHOLD, -24], [1, 0]),
  }));
  const keepRevealStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [16, SWIPE_THRESHOLD], [0, 1]),
  }));
  const trashRevealStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -16], [1, 0]),
  }));

  const [triedFileUri, setTriedFileUri] = useState(false);

  const handleVideoError = useCallback(() => {
    if (!triedFileUri) {
      setTriedFileUri(true);
      resolveVideoFileUri(item)
        .then(setVideoUri)
        .catch(() => {
          setVideoUri(null);
          setVideoError('Video tidak bisa diputar. Mungkin file aslinya masih di iCloud, coba lagi saat ada internet.');
        });
      return;
    }
    setVideoUri(null);
    setVideoError('Video tidak bisa diputar. Mungkin file aslinya masih di iCloud, coba lagi saat ada internet.');
  }, [item, triedFileUri]);

  const playVideo = () => {
    setVideoError(null);
    setTriedFileUri(false);
    setVideoUri(resolveVideoUri(item));
  };

  const metaParts = [
    formatDate(item.creationTime),
    item.sizeBytes != null
      ? formatBytes(item.sizeBytes)
      : item.isInCloud
        ? 'Di iCloud, ukuran belum dihitung'
        : 'Menghitung ukuran...',
    item.width && item.height ? `${item.width} x ${item.height}` : null,
    item.mediaType === 'video' ? formatDuration(item.duration) : null,
    item.albumTitle,
  ].filter(Boolean);

  return (
    <View style={styles.stack}>
      <Animated.View pointerEvents="none" style={[styles.reveal, styles.revealKeep, keepRevealStyle]}>
        <Ionicons name="thumbs-up" size={64} color="#4ADE80" />
        <Text style={[styles.revealText, { color: '#4ADE80' }]}>Simpan</Text>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.reveal, styles.revealTrash, trashRevealStyle]}>
        <Ionicons name="trash" size={64} color="#F87171" />
        <Text style={[styles.revealText, { color: '#F87171' }]}>Buang</Text>
      </Animated.View>
      {nextItem ? (
        <View
          style={[
            styles.nextCard,
            { backgroundColor: theme.surfaceContainer, borderColor: theme.border },
          ]}
          accessibilityElementsHidden>
          <Image
            source={{ uri: nextItem.id }}
            style={[StyleSheet.absoluteFill, styles.nextImage]}
            resizeMode="cover"
          />
        </View>
      ) : null}
      <GestureDetector gesture={pan}>
      <Animated.View
        style={[styles.card, { backgroundColor: '#000000', borderColor: theme.border }, cardStyle]}
        accessibilityLabel={`Pratinjau ${item.mediaType === 'video' ? 'video' : 'foto'} ${item.filename ?? ''}`}>
        {videoUri ? (
          <VideoPreview
            uri={videoUri}
            onError={handleVideoError}
          />
        ) : (
          <Image
            source={{ uri: item.id }}
            style={StyleSheet.absoluteFill}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        )}

        <View style={styles.metaBar} pointerEvents="none">
          <Text style={styles.metaText} numberOfLines={2}>
            {metaParts.join('  ·  ')}
          </Text>
          {videoError ? <Text style={styles.metaError}>{videoError}</Text> : null}
        </View>
        </Animated.View>
      </GestureDetector>
      {item.mediaType === 'video' && !videoUri ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Putar video"
          onPress={playVideo}
          style={({ pressed }) => [styles.playButton, { opacity: pressed ? 0.8 : 1 }]}>
          {videoLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Ionicons name="play" size={20} color="#FFFFFF" />
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1 },
  nextCard: {
    zIndex: 0,
    position: 'absolute',
    left: 12,
    right: 12,
    top: 12,
    bottom: 0,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  nextImage: { opacity: 0.8 },
  card: {
    zIndex: 2,
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  reveal: {
    zIndex: 1,
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  revealKeep: { backgroundColor: '#052E22', alignItems: 'flex-start', paddingLeft: 36 },
  revealTrash: { backgroundColor: '#3B0A0A', alignItems: 'flex-end', paddingRight: 36 },
  revealText: { fontFamily: fonts.bodySemi, fontSize: 40, letterSpacing: 0.5 },
  label: {
    position: 'absolute',
    top: 24,
    borderWidth: 3,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    opacity: 0.92,
  },
  labelKeep: { left: 20, transform: [{ rotate: '-8deg' }] },
  labelTrash: { right: 20, transform: [{ rotate: '8deg' }] },
  labelSkip: { alignSelf: 'center', transform: [{ rotate: '-4deg' }] },
  labelText: { fontFamily: fonts.bodySemi, fontSize: 18, letterSpacing: 1 },
  playButton: {
    position: 'absolute',
    alignSelf: 'center',
    top: '42%',
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoLoading: {
    position: 'absolute',
    alignSelf: 'center',
    top: '42%',
  },
  metaBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.62)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  metaText: { fontFamily: fonts.mono, color: '#FFFFFF', fontSize: 12, lineHeight: 16 },
  metaError: { fontFamily: fonts.body, color: '#FCA5A5', fontSize: 13, lineHeight: 18, marginTop: 4 },
});
