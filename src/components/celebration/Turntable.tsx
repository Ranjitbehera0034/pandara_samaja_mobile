import React, { useState } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion,
  useSharedValue, withTiming } from 'react-native-reanimated';
import type { Scene } from './scenes';

// The same 6x6 layout is used by scripts/celebration/encode.py. Each tile
// is a new camera angle, from -35 to +35 degrees. Only one texture is decoded.
const grid = 6;
const last = grid * grid - 1;
const rest = 26;
function clamp(n: number) {
  'worklet';
  return Math.min(last, Math.max(0, n));
}

export default function Turntable({ scene, size, od, year }: {
  scene: Scene; size: number; od: boolean; year: number;
}) {
  const tile = PixelRatio.roundToNearestPixel(size);
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  // Each year starts on the opposite side. A four-year cycle varies the
  // resting angle and speed without extra artwork or a new download.
  const phase = ((year - 2027) % 4 + 4) % 4;
  const entry = [2, 33, 6, 29][phase];
  const landing = [rest, 9, 30, 5][phase];
  const frame = useSharedValue(reduced ? rest : entry);
  const hold = useSharedValue(rest);
  const pose = useAnimatedStyle(() => {
    const i = Math.round(frame.value);
    return { transform: [
      { translateX: -(i % grid) * tile },
      { translateY: -Math.floor(i / grid) * tile },
    ] };
  });

  // On Android a Modal has its own native root. Keep the gesture handler
  // inside that root so a parent ScrollView doesn't steal horizontal drags.
  const drag = Gesture.Pan().enabled(loaded)
    .activeOffsetX([-5, 5]).failOffsetY([-14, 14])
    .onStart(() => {
      cancelAnimation(frame);
      hold.value = frame.value;
    })
    .onUpdate(event => {
      frame.value = clamp(hold.value - event.translationX * last / tile);
    })
    .onEnd(event => {
      frame.value = withTiming(clamp(frame.value - event.velocityX * .004), { duration: 240 });
    });
  const tap = Gesture.Tap().enabled(loaded).onEnd(() => {
    frame.value = withTiming(frame.value > last / 2 ? 3 : last - 3, { duration: 650 });
  });

  return (
    <GestureHandlerRootView style={{ width: tile, height: tile }}>
      <GestureDetector gesture={Gesture.Race(drag, tap)}>
        <View collapsable={false} style={{ width: tile, height: tile, overflow: 'hidden' }}
          accessible={loaded} accessibilityRole="adjustable"
          accessibilityLabel={od ? scene.od : scene.en}
          accessibilityHint={od ? 'ଘୁରାଇବାକୁ ବାମ ବା ଡାହାଣକୁ ଟାଣନ୍ତୁ' : 'Swipe horizontally to rotate'}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) => {
            const step = nativeEvent.actionName === 'increment' ? 5 : -5;
            frame.value = withTiming(clamp(frame.value + step), { duration: 180 });
          }}>
          {!loaded && <Image source={scene.poster} style={StyleSheet.absoluteFill} />}
          <Animated.View pointerEvents="none" style={[{
            width: grid * tile, height: grid * tile, opacity: loaded ? 1 : 0,
          }, pose]}>
            <Image source={scene.turn} style={StyleSheet.absoluteFill} contentFit="fill"
              cachePolicy="none" transition={0}
              onLoad={() => {
                if (loaded) return;
                setLoaded(true);
                if (!reduced) frame.value = withTiming(landing, {
                  duration: phase < 2 ? 1150 : 1380, easing: Easing.inOut(Easing.quad),
                });
              }}
            />
          </Animated.View>
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}
