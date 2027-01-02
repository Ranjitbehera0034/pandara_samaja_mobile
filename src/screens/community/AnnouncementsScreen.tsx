// src/screens/community/AnnouncementsScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, AlertCircle } from 'lucide-react-native';
import * as feedApi from '../../api/feed';
import { mapAnnouncement } from '../../utils/feedUtils';
import AnnouncementCard from '../../components/feed/AnnouncementCard';
import { announcementRows } from '../../utils/homeFeed';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function AnnouncementsScreen() {
  const navigation = useNavigation<any>();
  const { colors, spacing, radius, typography } = useTheme();
  const { lang, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const fetchAnnouncementsData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await feedApi.fetchAnnouncements();
      const rows = announcementRows(res);
      if (!rows) throw new Error('Invalid announcement response');
      const mapped = rows.map(mapAnnouncement);

      // Sort descending by timestamp
      mapped.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setAnnouncements(mapped);
    } catch (e) {
      console.error('[ANNOUNCEMENTS] Failed to load announcements:', e);
      Alert.alert(t('common', 'errorTitle'), t('announcements', 'loadError'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [lang]);

  useEffect(() => {
    fetchAnnouncementsData();
  }, [fetchAnnouncementsData]);

  const renderAnnouncementCard = ({ item }: { item: any }) => <AnnouncementCard item={item} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }} className="flex-1">
      {/* Top Header */}
      <View style={{ borderBottomColor: colors.border, backgroundColor: colors.bg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.md }} className="border-b flex-row items-center">
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ backgroundColor: colors.card + '80', padding: spacing.xs, borderRadius: radius.full }}>
          <ArrowLeft size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ color: colors.text, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, letterSpacing: 0.3, ...typography.heading }}>
          {t('announcements', 'title')}
        </Text>
      </View>

      {isLoading && !isRefreshing ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={announcements}
          keyExtractor={(item) => item.id}
          renderItem={renderAnnouncementCard}
          contentContainerStyle={{ padding: spacing.lg }}
          showsVerticalScrollIndicator={false}
          refreshing={isRefreshing}
          onRefresh={() => fetchAnnouncementsData(true)}
          ListEmptyComponent={
            <View style={{ backgroundColor: colors.card + '30', borderColor: colors.border + '50', paddingVertical: spacing.xxl + spacing.xxl, borderRadius: radius.xl, paddingHorizontal: spacing.xl }} className="items-center justify-center border">
              <AlertCircle size={48} color={colors.textFaint} style={{ marginBottom: spacing.lg }} />
              <Text style={{ color: colors.textMuted, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, textAlign: 'center', ...typography.title }}>
                {t('announcements', 'emptyTitle')}
              </Text>
              <Text style={{ color: colors.textFaint, fontFamily: lang === 'od' ? 'NotoSansOriya' : undefined, textAlign: 'center', marginTop: spacing.xs, ...typography.body }}>
                {t('announcements', 'emptySubtitle')}
              </Text>
            </View>
          }
        />
      )}

    </View>
  );
}
