import React from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { sceneFor, scenes } from '../celebration/scenes';
import Halo from '../celebration/Halo';
import { useLocalDay } from '../../hooks/useLocalDay';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTodayFestival } from '../../data/odiaFestivals';
import { FESTIVAL_IMAGES } from '../../data/festivalImages';

export default function DailyWelcome() {
  const today = useLocalDay();
  const day = getTodayFestival(today);
  const { user } = useAuth();
  const od = useLanguage().lang === 'od';
  const scene = sceneFor(day);
  const photo = scene === scenes.lotus && day?.imageKey && FESTIVAL_IMAGES[day.imageKey];
  const name = user?.name?.trim().split(/\s+/)[0];
  const title = day ? (od ? day.or : day.en) : (od ? 'ଜୟ ଜଗନ୍ନାଥ' : 'Jai Jagannath');
  const message = day
    ? (od ? 'ଆପଣ ଓ ଆପଣଙ୍କ ପରିବାରକୁ ହାର୍ଦ୍ଦିକ ଶୁଭେଚ୍ଛା।' : 'Warm wishes to you and your family.')
    : (od ? 'ପନ୍ଦରା ସମାଜକୁ ସ୍ୱାଗତ' : 'Welcome back') + (name ? ', ' + name : '') + '!';
  return (
    <LinearGradient accessible colors={[scene.base, scene.night, scene.sky]}
      start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }}
      style={{ marginBottom: 14, borderRadius: 24, overflow: 'hidden', justifyContent: 'center' }}>
      {photo ? (
        <View style={{ position: 'absolute', right: 0, width: '48%', height: '100%' }}>
          <Image source={photo} contentFit="cover" style={{ width: '100%', height: '100%' }} />
          <LinearGradient colors={[scene.night, scene.night + '00']} start={{x:0,y:0}} end={{x:.65,y:0}}
            style={{ position: 'absolute', width: '100%', height: '100%' }} />
        </View>
      ) : (
        <View pointerEvents="none" style={{ position: 'absolute', right: 4, width: '43%', maxWidth: 148, aspectRatio: 1 }}>
          <Halo scene={scene} compact />
          <Image source={scene.poster} contentFit="contain" style={{ width: '100%', height: '100%' }} />
        </View>
      )}
      <View style={{ minHeight: 150, justifyContent: 'center', paddingVertical: 17, paddingLeft: 18, paddingRight: '45%', gap: 4 }}>
        <Text style={{ color: '#FFDB98', fontSize: 12, fontWeight: '700' }}>
          {today.toLocaleDateString(od ? 'or-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
        </Text>
        <Text style={{ color: '#FFFDF5', fontSize: 23, fontWeight: '700', fontFamily: od ? 'NotoSansOriya-Bold' : undefined }}>{title}</Text>
        <Text style={{ color: '#EFFAF5', fontSize: 14, lineHeight: 21, fontFamily: od ? 'NotoSansOriya' : undefined }}>{message}</Text>
      </View>
    </LinearGradient>
  );
}
