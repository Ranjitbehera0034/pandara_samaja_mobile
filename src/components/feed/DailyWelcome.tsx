import React from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Sun, Sparkles } from 'lucide-react-native';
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
  const photo = day?.imageKey && FESTIVAL_IMAGES[day.imageKey];
  const name = user?.name?.trim().split(/\s+/)[0];
  const title = day ? (od ? day.or : day.en) : (od ? 'ଜୟ ଜଗନ୍ନାଥ' : 'Jai Jagannath');
  const message = day
    ? (od ? 'ଆପଣ ଓ ଆପଣଙ୍କ ପରିବାରକୁ ହାର୍ଦ୍ଦିକ ଶୁଭେଚ୍ଛା।' : 'Warm wishes to you and your family.')
    : (od ? 'ପନ୍ଦରା ସମାଜକୁ ସ୍ୱାଗତ' : 'Welcome back') + (name ? ', ' + name : '') + '!';
  const Icon = day ? Sparkles : Sun;
  return (
    <View accessible style={{ marginBottom: 14, borderRadius: 24, overflow: 'hidden', backgroundColor: '#104442' }}>
      {photo ? (
        <Image source={photo} contentFit="cover" style={{ position: 'absolute', right: 0, width: '56%', height: '100%' }} />
      ) : (
        <View style={{ position: 'absolute', right: 24, top: 36, alignItems: 'center', justifyContent: 'center', width: 60, height: 60 }}>
          {[82, 106, 130].map(size => (
            <View key={size} style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: '#FFD99160' }} />
          ))}
          <Icon size={44} color="#FFDB98" strokeWidth={1.4} />
        </View>
      )}
      <LinearGradient colors={['#103F40', '#104442FA', '#10444200']} locations={[0, 0.52, 1]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ minHeight: 132, justifyContent: 'center', paddingVertical: 18, paddingLeft: 20, paddingRight: '36%', gap: 4 }}>
        <Text style={{ color: '#FFDB98', fontSize: 12, fontWeight: '700' }}>
          {today.toLocaleDateString(od ? 'or-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
        </Text>
        <Text style={{ color: '#FFFDF5', fontSize: 23, fontWeight: '700', fontFamily: od ? 'NotoSansOriya-Bold' : undefined }}>{title}</Text>
        <Text style={{ color: '#EFFAF5', fontSize: 14, lineHeight: 21, fontFamily: od ? 'NotoSansOriya' : undefined }}>{message}</Text>
      </LinearGradient>
    </View>
  );
}
