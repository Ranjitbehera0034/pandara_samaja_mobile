// src/screens/admin/AdminAiFeedbackScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { ArrowLeft, CheckCircle2, Flag } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { AdminAiFeedbackItem, fetchAdminAiFeedback, resolveAdminAiFeedback } from '../../api/adminAi';

export default function AdminAiFeedbackScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { colors: C, spacing, radius, typography } = useTheme();
  const { lang, t } = useLanguage();
  const fontRegular = lang === 'od' ? 'NotoSansOriya' : undefined;
  const fontBold = lang === 'od' ? 'NotoSansOriya-Bold' : undefined;

  const [reports, setReports] = useState<AdminAiFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = () =>
    fetchAdminAiFeedback('all')
      .then((res) => {
        if (res.success) setReports(res.reports || []);
      })
      .catch(() => Alert.alert(t('common', 'errorTitle'), t('adminAi', 'feedbackLoadError')));

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    load().finally(() => setRefreshing(false));
  };

  const handleResolve = async (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await resolveAdminAiFeedback(id);
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'reviewed' } : r)));
    } catch {
      Alert.alert(t('common', 'errorTitle'), t('adminAi', 'feedbackResolveError'));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          backgroundColor: C.card,
          borderBottomWidth: 1,
          borderBottomColor: C.border,
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: spacing.xs }}>
          <ArrowLeft size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={{ color: C.text, fontFamily: fontBold, ...typography.title }}>
          {t('adminAi', 'feedbackTitle')}
        </Text>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={C.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: insets.bottom + spacing.xl }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={C.primary} />}
        >
          {reports.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm }}>
              <Flag size={28} color={C.textFaint} />
              <Text style={{ color: C.textMuted, fontFamily: fontRegular, ...typography.body }}>
                {t('adminAi', 'feedbackEmpty')}
              </Text>
            </View>
          ) : (
            reports.map((item) => {
              const isReviewed = item.status === 'reviewed';
              return (
                <View
                  key={item.id}
                  style={{
                    backgroundColor: C.card,
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: isReviewed ? C.border : C.warning + '50',
                    padding: spacing.lg,
                    gap: spacing.sm,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: C.textMuted, ...typography.caption }}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                    <Text style={{ color: isReviewed ? C.success : C.warning, ...typography.caption, fontWeight: '700' }}>
                      {isReviewed ? t('adminAi', 'statusReviewed') : t('adminAi', 'statusPending')}
                    </Text>
                  </View>

                  <Text style={{ color: C.textMuted, fontFamily: fontBold, ...typography.caption }}>
                    Q: {item.question_text}
                  </Text>
                  <Text style={{ color: C.text, fontFamily: fontRegular, ...typography.body }}>
                    {item.answer_text}
                  </Text>

                  {!isReviewed && (
                    <TouchableOpacity
                      onPress={() => handleResolve(item.id)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        alignSelf: 'flex-start',
                        gap: spacing.xs,
                        marginTop: spacing.xs,
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.xs + 2,
                        borderRadius: radius.full,
                        backgroundColor: C.success + '18',
                        borderWidth: 1,
                        borderColor: C.success + '45',
                      }}
                    >
                      <CheckCircle2 size={14} color={C.success} />
                      <Text style={{ color: C.success, ...typography.caption, fontWeight: '700' }}>
                        {t('adminAi', 'markReviewed')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}
