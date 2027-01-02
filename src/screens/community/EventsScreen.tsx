// src/screens/community/EventsScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, AppState, Linking, RefreshControl
} from 'react-native';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Calendar as CalendarIcon, Clock, MapPin, Users } from 'lucide-react-native';
import * as eventsApi from '../../api/events';
import { communityDirections, communityEventTime } from '../../utils/communityEvents';
import { cleanPhoto } from '../../utils/googleDriveUrl';
import SkeletonBox from '../../components/common/SkeletonBox';
import EmptyState from '../../components/common/EmptyState';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

type EventTab = 'upcoming' | 'past' | 'rsvped';
type CommunityEvent = {
  id: number;
  title: string;
  event_date: string | null;
  image_url?: string | null;
  location?: string | null;
  attendees_count: number;
  registered_by_me: boolean;
};

function EventsSkeleton({ colors, spacing, radius }: { colors: ReturnType<typeof useTheme>['colors']; spacing: ReturnType<typeof useTheme>['spacing']; radius: ReturnType<typeof useTheme>['radius'] }) {
  return (
    <View style={{ gap: spacing.lg }}>
      {[1, 2].map(i => (
        <View key={i} style={{ backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border + '80' }}>
          <SkeletonBox width="100%" height={160} borderRadius={0} />
          <View style={{ gap: spacing.md, padding: spacing.lg }}>
            <SkeletonBox width="80%" height={18} />
            <View style={{ gap: spacing.sm, marginVertical: spacing.xs }}>
              <SkeletonBox width="60%" height={11} />
              <SkeletonBox width="45%" height={11} />
            </View>
            <SkeletonBox width="100%" height={40} borderRadius={radius.sm} />
          </View>
        </View>
      ))}
    </View>
  );
}

export default function EventsScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { colors, spacing, radius, typography, shadow } = useTheme();
  const { lang, t } = useLanguage();
  const od = lang === 'od';
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<EventTab>('upcoming');
  const [rsvpingId, setRsvpingId] = useState<number | null>(null);
  const busy = useRef(false);

  const fetchEventsData = async (isRefresh = false) => {
    if (busy.current) return;
    busy.current = true;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await eventsApi.fetchEvents();
      if (!data.success || !Array.isArray(data.events)) throw new Error('Invalid event list');
      setEvents(data.events);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setNow(Date.now());
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEventsData();
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 60000);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') update();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const closedLabel = od ? 'ପଞ୍ଜୀକରଣ ବନ୍ଦ' : 'Registration closed';
  const handleRSVP = async (event: CommunityEvent) => {
    if (busy.current || event.registered_by_me) return;
    const schedule = communityEventTime(event.event_date);
    if (!schedule || Date.now() >= schedule.close) {
      setNow(Date.now());
      Alert.alert(closedLabel);
      return;
    }
    const eventId = event.id;
    busy.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRsvpingId(eventId);
    try {
      const data = await eventsApi.rsvpEvent(eventId);
      if (!data.success) throw new Error('Registration failed');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t('events', 'rsvpSuccessTitle'), t('events', 'rsvpSuccessMessage'));
      setEvents(prev => prev.map(e =>
        e.id === eventId
          ? { ...e, attendees_count: (Number(e.attendees_count) || 0) + 1, registered_by_me: true }
          : e
      ));
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(t('common', 'errorTitle'), t('events', 'rsvpError'));
    } finally {
      busy.current = false;
      setRsvpingId(null);
    }
  };

  const handleTabPress = (tab: EventTab) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  const handleRefresh = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await fetchEventsData(true);
  };

  const filteredEvents = events.filter(event => {
    const schedule = communityEventTime(event.event_date);
    const isPast = !!schedule && now >= schedule.close;
    if (activeTab === 'rsvped') return event.registered_by_me;
    return activeTab === 'past' ? isPast : !isPast;
  });
  if (activeTab === 'past') filteredEvents.reverse();

  const renderEventCard = (event: CommunityEvent) => {
    const schedule = communityEventTime(event.event_date);
    const dateObj = schedule ? new Date(schedule.start) : null;
    const locale = od ? 'or-IN' : 'en-IN';
    const timeZone = 'Asia/Kolkata';
    const formattedDateString = dateObj
      ? dateObj.toLocaleDateString(locale, { timeZone, year: 'numeric', month: 'long', day: 'numeric' })
        + (schedule?.timed ? ' · ' + dateObj.toLocaleTimeString(locale, { timeZone, hour: 'numeric', minute: '2-digit' }) + ' IST' : '')
      : (od ? 'ତାରିଖ ପରେ ଜଣାଯିବ' : 'Date to be announced');
    const closed = !schedule || now >= schedule.close;
    const isRegistered = event.registered_by_me;
    const photoUrl = cleanPhoto(event.image_url);
    const directions = communityDirections(event.location);

    return (
      <View
        key={event.id}
        style={{ backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border + '80', overflow: 'hidden', marginBottom: spacing.lg }}
      >
        {/* Banner Image */}
        {photoUrl && <View style={{ backgroundColor: colors.bg }} className="h-40 w-full overflow-hidden relative">
          <Image source={{ uri: photoUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={200} />
          {/* Calendar Badge overlay */}
          {dateObj && <View
            style={{ backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}
            className="absolute top-4 left-4 items-center justify-center"
          >
            <Text style={{ color: 'white', marginBottom: 2, ...typography.caption }} className="uppercase">
              {dateObj.toLocaleDateString(locale, { timeZone, month: 'short' })}
            </Text>
            <Text style={{ color: 'white', ...typography.title, lineHeight: 22 }}>
              {dateObj.toLocaleDateString(locale, { timeZone, day: 'numeric' })}
            </Text>
          </View>}
        </View>}

        {/* Info */}
        <View style={{ padding: spacing.lg }}>
          <Text style={{ color: colors.text, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, marginBottom: spacing.md, ...typography.title }}>
            {event.title}
          </Text>

          <View style={{ gap: spacing.sm + 2, marginBottom: spacing.xl }}>
            <View style={{ gap: spacing.sm }} className="flex-row items-center">
              <Clock size={16} color={colors.textMuted} />
              <Text style={{ flex: 1, color: colors.textMuted, ...typography.caption }}>
                {formattedDateString}
              </Text>
            </View>
            <View style={{ gap: spacing.sm }} className="flex-row items-center">
              <MapPin size={16} color={colors.textMuted} />
              <Text style={{ flex: 1, color: colors.textMuted, fontFamily: lang === 'od' ? 'NotoSansOriya' : undefined, ...typography.caption }}>
                {event.location?.trim() || t('events', 'locationTBA')}
              </Text>
            </View>
            <View style={{ gap: spacing.sm }} className="flex-row items-center">
              <Users size={16} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, fontFamily: lang === 'od' ? 'NotoSansOriya' : undefined, ...typography.caption }}>
                {event.attendees_count || 0} {t('events', 'attending')}
              </Text>
            </View>
          </View>

          {/* RSVP Actions */}
          {directions && !closed && (
            <TouchableOpacity
              accessibilityRole="link"
              onPress={() => Linking.openURL(directions).catch(() => Alert.alert(
                od ? 'Google Maps ଖୋଲି ହେଲା ନାହିଁ' : 'Could not open Google Maps',
                event.location ?? undefined
              ))}
              style={{ minHeight: 44, justifyContent: 'center', marginBottom: spacing.sm }}
            >
              <Text style={{ color: colors.primary, ...typography.bodyEmphasis }}>
                {od ? 'Google Maps ରେ ରାସ୍ତା ଦେଖନ୍ତୁ' : 'Get directions in Google Maps'}
              </Text>
            </TouchableOpacity>
          )}
          {closed || isRegistered ? (
            <Text style={{ color: colors.textMuted, textAlign: 'center', ...typography.bodyEmphasis }}>
              {isRegistered ? t('events', 'registered') : closedLabel}
            </Text>
          ) : <TouchableOpacity
            accessibilityRole="button"
            disabled={rsvpingId !== null || refreshing}
            onPress={() => handleRSVP(event)}
            style={{ backgroundColor: colors.primary, paddingVertical: spacing.md, borderRadius: radius.md, ...shadow.raised }}
            className="w-full flex-row items-center justify-center"
          >
            {rsvpingId === event.id ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={{ color: 'white', fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, ...typography.bodyEmphasis, fontWeight: '700' }}>
                {t('events', 'rsvpNow')}
              </Text>
            )}
          </TouchableOpacity>}
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      {/* Top Header */}
      <View style={{ borderBottomColor: colors.border, backgroundColor: colors.bg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md }} className="border-b flex-row items-center justify-between">
        <View style={{ gap: spacing.md }} className="flex-row items-center">
          <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); navigation.goBack(); }} style={{ backgroundColor: colors.card + '80', padding: spacing.xs, borderRadius: radius.full }}>
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={{ color: colors.text, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, letterSpacing: 0.3, ...typography.heading }}>
            {t('events', 'title')}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.card}
          />
        }
      >
        {/* Intro */}
        <View style={{ gap: spacing.md, marginBottom: spacing.lg }} className="flex-row items-center">
          <View style={{ backgroundColor: colors.primaryLight + '10', borderColor: colors.primaryLight + '20', borderRadius: radius.md }} className="w-10 h-10 border items-center justify-center">
            <CalendarIcon size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, ...typography.title }}>
              {t('events', 'communityEvents')}
            </Text>
            <Text style={{ color: colors.textMuted, ...typography.caption }}>{t('events', 'calendarSubtitle')}</Text>
          </View>
        </View>

        {/* Tab Filters */}
        <View style={{ borderBottomColor: colors.border + '80', marginBottom: spacing.xl - 4 }} className="flex-row border-b">
          {[
            { key: 'upcoming' as const, label: t('events', 'tabUpcoming') },
            { key: 'past' as const, label: t('events', 'tabPast') },
            { key: 'rsvped' as const, label: t('events', 'tabRsvped') },
          ].map(tab => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => handleTabPress(tab.key)}
                style={{ borderBottomColor: active ? colors.primary : 'transparent', paddingVertical: spacing.md }}
                className="flex-1 items-center border-b-2"
              >
                <Text style={{ color: active ? colors.primary : colors.textMuted, fontFamily: lang === 'od' ? 'NotoSansOriya-Bold' : undefined, ...typography.caption, fontWeight: '700' }}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Listing */}
        {failed && !loading && (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={handleRefresh}
            disabled={refreshing}
            style={{ backgroundColor: colors.card, padding: spacing.lg, borderRadius: radius.md, marginBottom: spacing.md }}
          >
            <Text accessibilityLiveRegion="polite" style={{ color: colors.text, ...typography.body }}>
              {t('events', 'loadError')}
            </Text>
            <Text style={{ color: colors.primary, marginTop: spacing.sm, ...typography.bodyEmphasis }}>
              {od ? 'ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ' : 'Try again'}
            </Text>
          </TouchableOpacity>
        )}
        {loading ? (
          <EventsSkeleton colors={colors} spacing={spacing} radius={radius} />
        ) : failed && !filteredEvents.length ? null : filteredEvents.length === 0 ? (
          <EmptyState
            emoji="📅"
            title={activeTab === 'past'
              ? (od ? 'କୌଣସି ପୂର୍ବ କାର୍ଯ୍ୟକ୍ରମ ନାହିଁ' : 'No past events')
              : t('events', activeTab === 'rsvped' ? 'noRsvpsTitle' : 'noUpcomingTitle')}
            subtitle={activeTab === 'past' ? undefined
              : t('events', activeTab === 'rsvped' ? 'noRsvpsSubtitle' : 'noUpcomingSubtitle')}
            action={activeTab === 'upcoming'
              ? { label: od ? 'ତାଲିକା ପୁଣି ଦେଖନ୍ତୁ' : 'Refresh events', onPress: handleRefresh }
              : { label: t('events', 'tabUpcoming'), onPress: () => handleTabPress('upcoming') }}
          />
        ) : (
          filteredEvents.map(renderEventCard)
        )}
      </ScrollView>
    </View>
  );
}
