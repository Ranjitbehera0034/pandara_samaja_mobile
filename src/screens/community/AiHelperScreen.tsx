// src/screens/community/AiHelperScreen.tsx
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
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Sparkles,
  Send,
  Flag,
  ArrowUpRight,
  Info,
} from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  AiNavigationHint,
  AiQuickFaq,
  fetchAiStatus,
  reportAiResponse,
  sendAiMessage,
} from '../../api/ai';

interface MessageItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'faq' | 'ai' | 'system';
  navigation?: AiNavigationHint | null;
  promptQuestion?: string;
  reported?: boolean;
}

const FEED_STACK_ROUTES = new Set([
  'Announcements',
  'Leaders',
  'Events',
  'Groups',
  'Matrimony',
  'Jobs',
  'JobSubmit',
  'Courses',
  'SongContest',
  'FamilyTree',
  'Settings',
]);

export default function AiHelperScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { colors: C, spacing, radius, typography } = useTheme();
  const { lang, t } = useLanguage();
  const fontRegular = lang === 'od' ? 'NotoSansOriya' : undefined;
  const fontBold = lang === 'od' ? 'NotoSansOriya-Bold' : undefined;

  const scrollRef = useRef<ScrollView>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const [dailyLimit, setDailyLimit] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<AiQuickFaq[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      source: 'system',
      text: t('aiHelper', 'welcomeMessage'),
    },
  ]);

  useEffect(() => {
    fetchAiStatus()
      .then((res) => {
        if (res.success) {
          setRemainingToday(res.remainingToday);
          setDailyLimit(res.dailyLimit);
          setFaqs(res.faqs || []);
        }
      })
      .catch(() => {
        // Non-blocking: user can still send FAQ questions
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const handleNavigate = (route: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!FEED_STACK_ROUTES.has(route)) return;
    if (route === 'Settings') {
      navigation.navigate('Feed', { screen: 'Settings' });
      return;
    }
    navigation.navigate('Feed', { screen: route });
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!overrideText) setInput('');

    const userMsg: MessageItem = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
    };

    const historyForApi = messages
      .filter((m) => m.source !== 'system')
      .slice(-4)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setSending(true);
    scrollToBottom();

    try {
      const res = await sendAiMessage({
        message: text,
        lang,
        history: historyForApi,
      });

      setRemainingToday(res.remainingToday);
      setDailyLimit(res.dailyLimit);

      const botMsg: MessageItem = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        source: res.source,
        text: res.answer,
        navigation: res.navigation,
        promptQuestion: text,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const data = err?.response?.data;
      const errText = data?.message || t('aiHelper', 'errorGeneric');
      if (typeof data?.remainingToday === 'number') {
        setRemainingToday(data.remainingToday);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          source: 'system',
          text: errText,
          navigation: data?.navigation || null,
        },
      ]);
    } finally {
      setSending(false);
      scrollToBottom();
    }
  };

  const handleReport = (msg: MessageItem) => {
    if (msg.reported) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      t('aiHelper', 'reportTitle'),
      t('aiHelper', 'reportConfirm'),
      [
        { text: t('common', 'cancel'), style: 'cancel' },
        {
          text: t('aiHelper', 'reportAction'),
          style: 'destructive',
          onPress: async () => {
            try {
              await reportAiResponse({
                questionText: msg.promptQuestion || '',
                answerText: msg.text,
                reason: 'Flagged by member in AI Helper',
              });
              setMessages((prev) =>
                prev.map((m) => (m.id === msg.id ? { ...m, reported: true } : m))
              );
              Alert.alert(t('aiHelper', 'reportSuccessTitle'), t('aiHelper', 'reportSuccessBody'));
            } catch {
              Alert.alert(t('common', 'errorTitle'), t('aiHelper', 'reportError'));
            }
          },
        },
      ]
    );
  };

  const renderMessageText = (raw: string, isUser: boolean) => {
    // Minimal inline **bold** rendering for clean FAQ answers without extra deps
    const segments = raw.split(/(\*\*[^*]+\*\*)/g);
    return (
      <Text
        style={{
          color: isUser ? '#ffffff' : C.text,
          fontFamily: fontRegular,
          ...typography.body,
          lineHeight: 21,
        }}
      >
        {segments.map((seg, idx) =>
          seg.startsWith('**') && seg.endsWith('**') ? (
            <Text key={idx} style={{ fontWeight: '700', fontFamily: fontBold }}>
              {seg.slice(2, -2)}
            </Text>
          ) : (
            <Text key={idx}>{seg}</Text>
          )
        )}
      </Text>
    );
  };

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
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.goBack();
            }}
            accessibilityRole="button"
            accessibilityLabel={t('common', 'back')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{ padding: spacing.xs }}
          >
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
              {t('aiHelper', 'title')}
            </Text>
            <Text style={{ color: C.textMuted, fontFamily: fontRegular, ...typography.caption }}>
              {remainingToday !== null && dailyLimit !== null
                ? `${remainingToday}/${dailyLimit} ${t('aiHelper', 'remainingToday')}`
                : t('aiHelper', 'subtitle')}
            </Text>
          </View>
        </View>
      </View>

      {/* Disclaimer banner (Google Play GenAI transparency + PII warning) */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
          backgroundColor: C.primary + '10',
          borderBottomWidth: 1,
          borderBottomColor: C.border,
        }}
      >
        <Info size={14} color={C.primary} />
        <Text style={{ color: C.textMuted, fontFamily: fontRegular, flex: 1, fontSize: 12, lineHeight: 16 }}>
          {t('aiHelper', 'disclaimer')}
        </Text>
      </View>

      {/* Chat & quick FAQ chips */}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          padding: spacing.lg,
          gap: spacing.md,
          paddingBottom: spacing.xl,
        }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={scrollToBottom}
      >
        {/* Quick FAQ buttons — instant answers, 0 AI quota used */}
        {!statusLoading && faqs.length > 0 && (
          <View style={{ gap: spacing.xs }}>
            <Text style={{ color: C.textMuted, fontFamily: fontBold, ...typography.caption, fontWeight: '700' }}>
              {t('aiHelper', 'quickTopicsLabel')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
              {faqs.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleSend(item.question[lang])}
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
                    {item.label[lang]}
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
                maxWidth: '88%',
                backgroundColor: isUser ? C.primary : C.card,
                borderRadius: radius.lg,
                borderWidth: isUser ? 0 : 1,
                borderColor: C.border,
                paddingHorizontal: spacing.md + 2,
                paddingVertical: spacing.md,
                gap: spacing.sm,
              }}
            >
              {renderMessageText(msg.text, isUser)}

              {/* Optional safe navigation button */}
              {msg.navigation && (
                <TouchableOpacity
                  onPress={() => handleNavigate(msg.navigation!.route)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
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
              )}

              {/* Footer metadata + Report action for AI replies */}
              {!isUser && msg.source === 'ai' && (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
                  <Text style={{ color: C.textFaint, fontSize: 11, fontFamily: fontRegular }}>
                    {t('aiHelper', 'aiBadge')}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleReport(msg)}
                    disabled={msg.reported}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                  >
                    <Flag size={12} color={msg.reported ? C.success : C.textFaint} />
                    <Text style={{ color: msg.reported ? C.success : C.textFaint, fontSize: 11, fontFamily: fontRegular }}>
                      {msg.reported ? t('aiHelper', 'reported') : t('aiHelper', 'reportAction')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
              {!isUser && msg.source === 'faq' && (
                <Text style={{ color: C.textFaint, fontSize: 11, fontFamily: fontRegular }}>
                  {t('aiHelper', 'faqBadge')}
                </Text>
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
          placeholder={t('aiHelper', 'inputPlaceholder')}
          placeholderTextColor={C.textFaint}
          multiline
          maxLength={500}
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
          accessibilityRole="button"
          accessibilityLabel={t('aiHelper', 'inputPlaceholder')}
          accessibilityState={{ disabled: sending || !input.trim() }}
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
