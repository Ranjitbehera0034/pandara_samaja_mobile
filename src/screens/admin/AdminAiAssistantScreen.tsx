// src/screens/admin/AdminAiAssistantScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Share,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Sparkles,
  Send,
  ArrowUpRight,
  Share2,
  Flag,
} from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  AdminAiNavHint,
  AdminAiQuickAction,
  AdminPendingCounts,
  fetchAdminAiStatus,
  sendAdminAiMessage,
} from '../../api/adminAi';

interface MessageItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'ai' | 'snapshot' | 'system';
  navigation?: AdminAiNavHint | null;
}

const ALLOWED_ADMIN_ROUTES = new Set([
  'AdminJobSubmissions',
  'AdminJobEditSuggestions',
  'AdminMatrimonyApplications',
  'AdminAnnouncements',
  'AdminSongContests',
  'AdminAnalytics',
  'AdminReports',
  'AdminAiFeedback',
  'AdminJobs',
]);

export default function AdminAiAssistantScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { colors: C, spacing, radius, typography } = useTheme();
  const { lang, t } = useLanguage();
  const fontRegular = lang === 'od' ? 'NotoSansOriya' : undefined;
  const fontBold = lang === 'od' ? 'NotoSansOriya-Bold' : undefined;

  const scrollRef = useRef<ScrollView>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const [dailyLimit, setDailyLimit] = useState<number | null>(null);
  const [counts, setCounts] = useState<AdminPendingCounts | null>(null);
  const [quickActions, setQuickActions] = useState<AdminAiQuickAction[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      source: 'system',
      text: t('adminAi', 'welcomeMessage'),
    },
  ]);

  useEffect(() => {
    fetchAdminAiStatus()
      .then((res) => {
        if (res.success) {
          setRemainingToday(res.remainingToday);
          setDailyLimit(res.dailyLimit);
          setCounts(res.pendingCounts);
          setQuickActions(res.quickActions || []);
        }
      })
      .catch(() => {
        // Non-blocking
      });
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const navigateSafe = (route: string) => {
    if (!ALLOWED_ADMIN_ROUTES.has(route)) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate(route);
  };

  const handleShareDraft = (text: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Share.share({ message: text }).catch(() => {});
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!overrideText) setInput('');

    const historyForApi = messages
      .filter((m) => m.source !== 'system')
      .slice(-4)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', text }]);
    setSending(true);
    scrollToBottom();

    try {
      const res = await sendAdminAiMessage({
        message: text,
        lang,
        history: historyForApi,
      });

      setRemainingToday(res.remainingToday);
      setDailyLimit(res.dailyLimit);
      if (res.pendingCounts) setCounts(res.pendingCounts);

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          source: res.source,
          text: res.answer,
          navigation: res.navigation,
        },
      ]);
    } catch (err: any) {
      const data = err?.response?.data;
      if (typeof data?.remainingToday === 'number') setRemainingToday(data.remainingToday);
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          source: 'system',
          text: data?.message || t('adminAi', 'errorGeneric'),
        },
      ]);
    } finally {
      setSending(false);
      scrollToBottom();
    }
  };

  const pendingTiles = counts
    ? [
        { key: 'jobs', label: t('adminAi', 'tileJobs'), value: counts.jobSubmissions, route: 'AdminJobSubmissions' },
        { key: 'edits', label: t('adminAi', 'tileEdits'), value: counts.jobEditSuggestions, route: 'AdminJobEditSuggestions' },
        { key: 'matrimony', label: t('adminAi', 'tileMatrimony'), value: counts.matrimonyApplications, route: 'AdminMatrimonyApplications' },
        { key: 'ai', label: t('adminAi', 'tileAiReports'), value: counts.aiFeedbackReports, route: 'AdminAiFeedback' },
      ]
    : [];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          backgroundColor: C.card,
          borderBottomWidth: 1,
          borderBottomColor: C.border,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
            <ArrowLeft size={22} color={C.text} />
          </TouchableOpacity>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: radius.full,
              backgroundColor: C.primary + '18',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={18} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontFamily: fontBold, ...typography.title }}>
              {t('adminAi', 'title')}
            </Text>
            <Text style={{ color: C.textMuted, fontFamily: fontRegular, ...typography.caption }}>
              {remainingToday !== null && dailyLimit !== null
                ? `${remainingToday}/${dailyLimit} ${t('adminAi', 'remainingToday')}`
                : t('adminAi', 'subtitle')}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => navigateSafe('AdminAiFeedback')}
          accessibilityLabel={t('adminAi', 'feedbackTitle')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: spacing.sm + 2,
            paddingVertical: spacing.xs + 2,
            borderRadius: radius.full,
            backgroundColor: C.warning + '18',
            borderWidth: 1,
            borderColor: C.warning + '40',
          }}
        >
          <Flag size={13} color={C.warning} />
          <Text style={{ color: C.warning, fontFamily: fontBold, fontSize: 11, fontWeight: '700' }}>
            {counts ? counts.aiFeedbackReports : 0}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Live pending review snapshot strip */}
      {pendingTiles.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2 }}
          style={{ maxHeight: 74, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.card }}
        >
          {pendingTiles.map((tile) => (
            <TouchableOpacity
              key={tile.key}
              onPress={() => navigateSafe(tile.route)}
              style={{
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.xs + 2,
                borderRadius: radius.md,
                backgroundColor: tile.value > 0 ? C.warning + '15' : C.bg,
                borderWidth: 1,
                borderColor: tile.value > 0 ? C.warning + '45' : C.border,
                alignItems: 'center',
                minWidth: 82,
              }}
            >
              <Text style={{ color: tile.value > 0 ? C.warning : C.text, ...typography.bodyEmphasis, fontWeight: '700' }}>
                {tile.value}
              </Text>
              <Text style={{ color: C.textMuted, fontFamily: fontRegular, fontSize: 10 }}>
                {tile.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={scrollToBottom}
      >
        {/* Quick Admin Prompt Chips */}
        {quickActions.length > 0 && (
          <View style={{ gap: spacing.xs }}>
            <Text style={{ color: C.textMuted, fontFamily: fontBold, ...typography.caption, fontWeight: '700' }}>
              {t('adminAi', 'quickActionsLabel')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
              {quickActions.map((act) => (
                <TouchableOpacity
                  key={act.id}
                  onPress={() => handleSend(act.prompt[lang])}
                  disabled={sending}
                  style={{
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm,
                    borderRadius: radius.full,
                    backgroundColor: C.card,
                    borderWidth: 1,
                    borderColor: C.border,
                  }}
                >
                  <Text style={{ color: C.primary, fontFamily: fontBold, ...typography.caption, fontWeight: '600' }}>
                    {act.label[lang]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Messages */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <View
              key={msg.id}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
                backgroundColor: isUser ? C.primary : C.card,
                borderRadius: radius.lg,
                borderWidth: isUser ? 0 : 1,
                borderColor: C.border,
                paddingHorizontal: spacing.md + 2,
                paddingVertical: spacing.md,
                gap: spacing.sm,
              }}
            >
              <Text
                selectable
                style={{
                  color: isUser ? '#ffffff' : C.text,
                  fontFamily: fontRegular,
                  ...typography.body,
                  lineHeight: 21,
                }}
              >
                {msg.text}
              </Text>

              {!isUser && (msg.navigation || msg.source === 'ai') && (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {msg.navigation ? (
                    <TouchableOpacity
                      onPress={() => navigateSafe(msg.navigation!.route)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: spacing.xs,
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.xs + 2,
                        borderRadius: radius.full,
                        backgroundColor: C.primary + '15',
                        borderWidth: 1,
                        borderColor: C.primary + '40',
                      }}
                    >
                      <Text style={{ color: C.primary, fontFamily: fontBold, ...typography.caption, fontWeight: '700' }}>
                        {msg.navigation.label}
                      </Text>
                      <ArrowUpRight size={14} color={C.primary} />
                    </TouchableOpacity>
                  ) : (
                    <View />
                  )}

                  {msg.source === 'ai' && (
                    <TouchableOpacity
                      onPress={() => handleShareDraft(msg.text)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    >
                      <Share2 size={13} color={C.textMuted} />
                      <Text style={{ color: C.textMuted, fontSize: 11, fontFamily: fontRegular }}>
                        {t('adminAi', 'copyOrShare')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          );
        })}

        {sending && (
          <View
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              backgroundColor: C.card,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: C.border,
              paddingHorizontal: spacing.md + 2,
              paddingVertical: spacing.md,
            }}
          >
            <ActivityIndicator size="small" color={C.primary} />
            <Text style={{ color: C.textMuted, fontFamily: fontRegular, ...typography.caption }}>
              {t('aiHelper', 'thinking')}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.sm + 2,
          paddingBottom: insets.bottom + spacing.sm + 2,
          backgroundColor: C.card,
          borderTopWidth: 1,
          borderTopColor: C.border,
        }}
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={t('adminAi', 'inputPlaceholder')}
          placeholderTextColor={C.textFaint}
          multiline
          maxLength={800}
          editable={!sending}
          style={{
            flex: 1,
            maxHeight: 100,
            backgroundColor: C.bg,
            borderWidth: 1,
            borderColor: C.border,
            borderRadius: radius.lg,
            paddingHorizontal: spacing.md + 2,
            paddingVertical: spacing.sm + 2,
            color: C.text,
            fontFamily: fontRegular,
            ...typography.body,
          }}
        />
        <TouchableOpacity
          onPress={() => handleSend()}
          disabled={sending || !input.trim()}
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.full,
            backgroundColor: sending || !input.trim() ? C.border : C.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Send size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
