import React, { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Briefcase, CalendarDays, Heart, Network, GraduationCap, Users, Radio, Mic2,
  ChevronDown, ChevronUp, Images, CalendarHeart, Megaphone, Sparkles,
} from 'lucide-react-native';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';

// Only link to existing Feed stack screens. Eligibility checks stay on the
// destination (including Matrimony) regardless of where the member came from.
const services = [
  { route: 'Jobs', en: 'Jobs', od: 'ଚାକିରି', icon: Briefcase },
  { route: 'Events', en: 'Events', od: 'କାର୍ଯ୍ୟକ୍ରମ', icon: CalendarDays },
  { route: 'Matrimony', en: 'Matrimony', od: 'ବିବାହ', icon: Heart },
  { route: 'FamilyTree', en: 'Family tree', od: 'ବଂଶାବଳୀ', icon: Network },
  { route: 'Courses', en: 'Courses', od: 'କୋର୍ସ', icon: GraduationCap },
  { route: 'Leaders', en: 'Leaders', od: 'ନେତୃବୃନ୍ଦ', icon: Users },
  { route: 'LiveStream', en: 'Live', od: 'ସିଧା ପ୍ରସାରଣ', icon: Radio },
  { route: 'SongContest', en: 'Song contest', od: 'ସଙ୍ଗୀତ ପ୍ରତିଯୋଗିତା', icon: Mic2 },
  { route: 'FamilyAlbums', en: 'Albums', od: 'ଆଲବମ୍', icon: Images },
  { route: 'FamilyEvents', en: 'Family events', od: 'ପାରିବାରିକ ଉତ୍ସବ', icon: CalendarHeart },
  { route: 'Announcements', en: 'Notices', od: 'ଘୋଷଣା', icon: Megaphone },
  { route: 'AiHelper', en: 'AI helper', od: 'AI ସହାୟକ', icon: Sparkles },
] as const;

export default function HomeServices() {
  const { lang } = useLanguage();
  const { colors, scheme, radius } = useTheme();
  const navigation = useNavigation<any>();
  const [expanded, setExpanded] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const narrow = (width - 40) / fontScale < 310;
  const od = lang === 'od';
  const mainInk = scheme === 'dark' ? colors.primaryLight : colors.primary;
  const title = od ? 'ସମାଜ ସେବା' : 'Community services';
  const toggle = expanded ? (od ? 'କମ୍ ଦେଖନ୍ତୁ' : 'Show less') : (od ? 'ସବୁ ଦେଖନ୍ତୁ' : 'View all');
  const Arrow = expanded ? ChevronUp : ChevronDown;

  return (
    <View style={{ marginBottom: 14, paddingHorizontal: 8, paddingBottom: 8, borderWidth: 1,
      borderColor: colors.border, backgroundColor: colors.card, borderRadius: radius.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 7, flexWrap: 'wrap' }}>
        <Text accessibilityRole="header" style={{ fontSize: 16, flexGrow: 1, fontWeight: '700',
          color: colors.text, paddingVertical: 8, fontFamily: od ? 'NotoSansOriya-Bold' : undefined }}>
          {title}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel={toggle + ' · ' + title}
          accessibilityState={{ expanded }} onPress={() => setExpanded(previous => !previous)}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 3,
            paddingHorizontal: 7, minHeight: 48, opacity: pressed ? .6 : 1 })}>
          <Text style={{ color: mainInk, fontSize: 13, fontWeight: '600',
            fontFamily: od ? 'NotoSansOriya' : undefined }}>{toggle}</Text>
          <Arrow color={mainInk} size={15} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {services.slice(0, expanded ? services.length : 4).map(({ route, icon: Icon, ...labels }, i) => {
          const ink = i % 4 === 1 || i % 4 === 2 ? colors.accent : mainInk;
          return (
            <Pressable key={route} accessibilityRole="button" accessibilityLabel={labels[lang]}
              onPress={() => navigation.navigate(route)}
              style={({ pressed }) => ({ width: narrow ? '50%' : '25%', alignItems: 'center',
                paddingHorizontal: 2, paddingTop: 3, paddingBottom: 8, gap: 6,
                borderRadius: radius.md, backgroundColor: pressed ? colors.bg : 'transparent' })}>
              <View style={{ backgroundColor: ink + '19', borderRadius: 15, height: 42, width: 42,
                alignItems: 'center', justifyContent: 'center' }}>
                <Icon color={ink} size={22} strokeWidth={1.9} />
              </View>
              <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text, textAlign: 'center',
                fontFamily: od ? 'NotoSansOriya' : undefined }}>{labels[lang]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
