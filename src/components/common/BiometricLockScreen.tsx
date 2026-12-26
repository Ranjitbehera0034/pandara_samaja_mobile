// src/components/common/BiometricLockScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Fingerprint, ShieldCheck, LogOut } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { BiometricScope, clearBiometricLock, unlockWithBiometrics } from '../../utils/biometricAuth';

interface Props {
  scope: BiometricScope;
  displayName?: string | null;
  onUnlocked: () => void;
  onFallbackLogout: () => Promise<void>;
}

export default function BiometricLockScreen({
  scope,
  displayName,
  onUnlocked,
  onFallbackLogout,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors: C, spacing, radius, typography } = useTheme();
  const { lang, t } = useLanguage();
  const fontRegular = lang === 'od' ? 'NotoSansOriya' : undefined;
  const fontBold = lang === 'od' ? 'NotoSansOriya-Bold' : undefined;

  const [unlocking, setUnlocking] = useState(false);
  const [failed, setFailed] = useState(false);
  const attemptedAuto = useRef(false);

  const attemptUnlock = async () => {
    if (unlocking) return;
    setUnlocking(true);
    setFailed(false);
    try {
      const res = await unlockWithBiometrics(scope, t('biometric', 'promptUnlock'));
      if (res.status === 'unlocked') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onUnlocked();
        return;
      }
      if (res.status === 'invalidated') {
        await clearBiometricLock(scope);
        Alert.alert(
          t('biometric', 'keyChangedTitle'),
          t('biometric', 'keyChangedBody'),
          [{ text: t('common', 'ok'), onPress: () => { onFallbackLogout(); } }]
        );
        return;
      }
      setFailed(true);
    } finally {
      setUnlocking(false);
    }
  };

  useEffect(() => {
    if (!attemptedAuto.current) {
      attemptedAuto.current = true;
      attemptUnlock();
    }
  }, []);

  const handleUseOtp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t('biometric', 'useOtpTitle'),
      t('biometric', 'useOtpConfirm'),
      [
        { text: t('common', 'cancel'), style: 'cancel' },
        {
          text: t('biometric', 'useOtpAction'),
          style: 'destructive',
          onPress: async () => {
            await clearBiometricLock(scope);
            await onFallbackLogout();
          },
        },
      ]
    );
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.bg,
        paddingTop: insets.top + spacing.xxl,
        paddingBottom: insets.bottom + spacing.xxl,
        paddingHorizontal: spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 96,
          height: 96,
          borderRadius: radius.full,
          backgroundColor: C.primary + '18',
          borderWidth: 1,
          borderColor: C.primary + '40',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.xl,
        }}
      >
        <Fingerprint size={46} color={C.primary} />
      </View>

      <Text style={{ color: C.text, fontFamily: fontBold, textAlign: 'center', ...typography.display }}>
        {t('biometric', 'lockTitle')}
      </Text>
      {displayName ? (
        <Text style={{ color: C.primary, fontFamily: fontBold, marginTop: spacing.xs, ...typography.label }}>
          {displayName}
        </Text>
      ) : null}
      <Text
        style={{
          color: C.textMuted,
          fontFamily: fontRegular,
          textAlign: 'center',
          marginTop: spacing.sm,
          marginBottom: spacing.xxl,
          ...typography.body,
        }}
      >
        {failed ? t('biometric', 'lockFailedHint') : t('biometric', 'lockSubtitle')}
      </Text>

      <TouchableOpacity
        onPress={attemptUnlock}
        disabled={unlocking}
        style={{
          width: '100%',
          maxWidth: 300,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          backgroundColor: C.primary,
          borderRadius: radius.lg,
          paddingVertical: spacing.md + 2,
          marginBottom: spacing.md,
        }}
      >
        {unlocking ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <ShieldCheck size={20} color="#ffffff" />
            <Text style={{ color: '#ffffff', fontFamily: fontBold, ...typography.label, fontWeight: '700' }}>
              {t('biometric', 'unlockButton')}
            </Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleUseOtp}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          paddingVertical: spacing.md,
        }}
      >
        <LogOut size={16} color={C.textMuted} />
        <Text style={{ color: C.textMuted, fontFamily: fontRegular, ...typography.caption }}>
          {t('biometric', 'useOtpAction')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
