import React, { useState } from 'react';
import { Modal, ScrollView, View, Text, Pressable, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, MoveHorizontal } from 'lucide-react-native';
import { useReducedMotion } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';
import Halo from '../celebration/Halo';
import { sceneFor } from '../celebration/scenes';
import Turntable from '../celebration/Turntable';

export default function WelcomeModal({ onClose }: { onClose?: () => void }) {
  const { user } = useAuth();
  const od = useLanguage().lang === 'od';
  const [visible, setVisible] = useState(true);
  const { today, occasion: day, occasions, nextOccasion } = useTheme();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();

  // Release the turntable texture as soon as the greeting closes.
  if (!visible) return null;
  const scene = sceneFor(day);
  const size = Math.min(width - 36, 370);
  const art = Math.round(Math.min(size * .71, Math.max(150, height * .34)));
  const name = user?.name?.trim().split(/\s+/)[0];
  const title = day
    ? (od ? day.or : day.en)
    : (od ? 'ଜୟ ଜଗନ୍ନାଥ' : 'Jai Jagannath');
  const greeting = day?.wish
    ? day.wish[od ? 1 : 0]
    : (od ? 'ପନ୍ଦରା ସମାଜକୁ ଆପଣଙ୍କୁ ହାର୍ଦ୍ଦିକ ସ୍ୱାଗତ।' : 'Welcome to Pandara Samaja!');
  const dismiss = () => {
    setVisible(false);
    onClose?.();
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Modal visible transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={dismiss}>
      <ScrollView style={{ backgroundColor: 'rgba(3,15,24,.72)' }}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 22 }}>
        <LinearGradient colors={[scene.sky, scene.night, scene.base]} locations={[0, .52, 1]}
          style={{ width: size, borderRadius: 32, overflow: 'hidden', borderWidth: 1,
            borderColor: '#F8D99888', paddingTop: 16, paddingBottom: 22, alignItems: 'center' }}>
          <View style={{ alignSelf: 'stretch', alignItems: 'center', overflow: 'hidden' }}>
            <Halo scene={scene} />
            <Turntable key={day ? day.date + day.en : today.getFullYear()} scene={scene}
              year={today.getFullYear()} size={art} od={od} />
          </View>
          <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center', marginTop: 4 }}>
            <MoveHorizontal size={16} color="#FFDE9C" />
            <Text style={{ color: '#FFDE9C', fontSize: 12, fontFamily: od ? 'NotoSansOriya' : undefined }}>
              {od ? 'ଘୁରାଇବାକୁ ଟାଣନ୍ତୁ' : 'Swipe to rotate'}
            </Text>
          </View>
          <View style={{ paddingHorizontal: 24, alignSelf: 'stretch' }}>
            <Text accessibilityRole="header" style={{ color: '#FFF3D4', fontSize: 26, lineHeight: 39,
              textAlign: 'center', marginTop: 12, fontFamily: od ? 'NotoSansOriya-Bold' : undefined, fontWeight: '700' }}>
              {title}
            </Text>
            <Text style={{ color: '#F7F4EB', textAlign: 'center', fontSize: 16, lineHeight: 25,
              fontFamily: od ? 'NotoSansOriya' : undefined, marginTop: 5 }}>
              {name && !day ? name + ', ' : ''}{greeting}
            </Text>
            {day && occasions.length > 1 && (
              <Pressable accessibilityRole="button" onPress={nextOccasion}
                style={{ alignItems: 'center', justifyContent: 'center', minHeight: 44 }}>
                <Text style={{ color: '#FFE3A6', fontSize: 14, fontFamily: od ? 'NotoSansOriya' : undefined }}>
                  {occasions.indexOf(day) + 1} / {occasions.length} · {od ? 'ପରବର୍ତ୍ତୀ ଅବସର' : 'Next occasion'} →
                </Text>
              </Pressable>
            )}
            <Pressable accessibilityRole="button" onPress={dismiss}
              style={{ marginTop: 18, borderRadius: 18, backgroundColor: '#B97830', paddingBottom: 3 }}>
              <LinearGradient colors={['#FFEEBB','#F9CB73']} style={{ flexDirection: 'row', gap: 10,
                justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12,
                paddingVertical: 12, minHeight: 48, borderRadius: 18 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: scene.base, flexShrink: 1,
                  fontFamily: od ? 'NotoSansOriya-Bold' : undefined }}>
                  {od ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ' : 'Continue'}
                </Text>
                <ArrowRight size={19} color={scene.base} />
              </LinearGradient>
            </Pressable>
          </View>
        </LinearGradient>
      </ScrollView>
    </Modal>
  );
}
