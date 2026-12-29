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
  const keepGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [12, SWIPE_THRESHOLD], [0, 1]),
  }));
  const trashGlowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -12], [1, 0]),
  }));
  const keepIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [24, SWIPE_THRESHOLD], [0, 1]),
    transform: [{ scale: interpolate(translateX.value, [24, SWIPE_THRESHOLD], [0.7, 1]) }],
  }));
  const trashIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -24], [1, 0]),
    transform: [{ scale: interpolate(translateX.value, [-SWIPE_THRESHOLD, -24], [1, 0.7]) }],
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

        <Animated.View pointerEvents="none" style={[styles.edgeGlow, styles.edgeGlowKeep, keepGlowStyle]} />
        <Animated.View pointerEvents="none" style={[styles.edgeGlow, styles.edgeGlowTrash, trashGlowStyle]} />
        <Animated.View pointerEvents="none" style={[styles.edgeIcon, styles.edgeIconKeep, keepIconStyle]}>
          <Ionicons name="folder" size={34} color="#FFFFFF" />
          <Text style={styles.edgeIconText}>Simpan</Text>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.edgeIcon, styles.edgeIconTrash, trashIconStyle]}>
          <Ionicons name="trash" size={34} color="#FFFFFF" />
          <Text style={styles.edgeIconText}>Buang</Text>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.label, styles.labelKeep, { borderColor: theme.keep, backgroundColor: theme.surface }, keepLabelStyle]}>
          <Text style={[styles.labelText, { color: theme.keep }]}>SIMPAN</Text>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.label, styles.labelTrash, { borderColor: theme.trash, backgroundColor: theme.surface }, trashLabelStyle]}>
          <Text style={[styles.labelText, { color: theme.trash }]}>BUANG</Text>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.label, styles.labelSkip, { borderColor: theme.skip, backgroundColor: theme.surface }, skipLabelStyle]}>
          <Text style={[styles.labelText, { color: theme.skip }]}>LEWATI</Text>
        </Animated.View>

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
            <Ionicons name="play" size={34} color="#FFFFFF" />
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1 },
  nextCard: {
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
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  edgeGlow: { position: 'absolute', top: 72, bottom: 72, width: 88, borderRadius: 44 },
  edgeGlowKeep: { left: 0, backgroundColor: 'rgba(4,120,87,0.38)', shadowColor: '#047857', shadowOpacity: 0.9, shadowRadius: 36, shadowOffset: { width: 24, height: 0 } },
  edgeGlowTrash: { right: 0, backgroundColor: 'rgba(200,50,50,0.38)', shadowColor: '#C83232', shadowOpacity: 0.9, shadowRadius: 36, shadowOffset: { width: -24, height: 0 } },
  edgeIcon: { position: 'absolute', top: '42%', width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', gap: 2 },
  edgeIconKeep: { left: 22, backgroundColor: 'rgba(4,120,87,0.88)' },
  edgeIconTrash: { right: 22, backgroundColor: 'rgba(200,50,50,0.88)' },
  edgeIconText: { fontFamily: fonts.bodySemi, color: '#FFFFFF', fontSize: 14 },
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
