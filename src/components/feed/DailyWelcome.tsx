import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { sceneFor } from '../celebration/scenes';
import Halo from '../celebration/Halo';
import WelcomeModal from '../common/WelcomeModal';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function DailyWelcome() {
  const { today, occasion: day, occasions, nextOccasion } = useTheme();
  const { user } = useAuth();
  const [replay, setReplay] = useState(false);
  const reduced = useReducedMotion();
  const od = useLanguage().lang === 'od';
  const scene = sceneFor(day);
  const name = user?.name?.trim().split(/\s+/)[0];
  const title = day ? (od ? day.or : day.en) : (od ? 'ଜୟ ଜଗନ୍ନାଥ' : 'Jai Jagannath');
  const message = day?.wish?.[od ? 1 : 0] ??
    (od ? 'ପନ୍ଦରା ସମାଜକୁ ସ୍ୱାଗତ' : 'Welcome back') + (name ? ', ' + name : '') + '!';

  return (
    <LinearGradient colors={[scene.base, scene.night, scene.sky]}
      start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }}
      style={{ marginBottom: 14, borderRadius: 24, overflow: 'hidden', justifyContent: 'center' }}>
      <Pressable accessibilityRole="button" onPress={() => setReplay(true)}
        accessibilityLabel={od ? 'ପୁଣି ଶୁଭେଚ୍ଛା ଦେଖନ୍ତୁ' : 'Replay 3D greeting'}
        style={{ position: 'absolute', zIndex: 1, right: 4, width: '43%', maxWidth: 148, aspectRatio: 1 }}>
        <Halo scene={scene} compact />
        <Animated.View key={day ? day.date + day.en : 'ordinary'}
          entering={reduced ? undefined : FadeInDown.duration(440)} style={{ flex: 1 }}>
          <Image source={scene.poster} contentFit="contain" style={{ width: '100%', height: '100%' }} />
        </Animated.View>
      </Pressable>
      {replay && <WelcomeModal onClose={() => setReplay(false)} />}
      <View style={{ minHeight: 150, justifyContent: 'center', paddingVertical: 17,
        paddingLeft: 18, paddingRight: '45%', gap: 4 }}>
        <Text style={{ color: '#FFDB98', fontSize: 12, fontWeight: '700' }}>
          {today.toLocaleDateString(od ? 'or-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
        </Text>
        <Text style={{ color: '#FFFDF5', fontSize: title.length > 20 ? 18 : 23, fontWeight: '700',
          fontFamily: od ? 'NotoSansOriya-Bold' : undefined }}>{title}</Text>
        <Text style={{ color: '#EFFAF5', fontSize: 14, lineHeight: 21,
          fontFamily: od ? 'NotoSansOriya' : undefined }}>{message}</Text>
        {day && occasions.length > 1 && (
          <Pressable accessibilityRole="button" onPress={nextOccasion}
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: '#FFDB98', fontSize: 13, fontFamily: od ? 'NotoSansOriya' : undefined }}>
              {occasions.indexOf(day)+1}/{occasions.length} · {od ? 'ପରବର୍ତ୍ତୀ' : 'Next occasion'} →
            </Text>
          </Pressable>
        )}
      </View>
    </LinearGradient>
  );
}
