// src/navigation/RootNavigator.tsx
import React, { useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme, createNavigationContainerRef } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useTheme } from '../theme/ThemeContext';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import AdminStack from './AdminStack';
import LoadingScreen from '../components/common/LoadingScreen';
import AnimatedSplash from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import WelcomeModal from '../components/common/WelcomeModal';
import BiometricLockScreen from '../components/common/BiometricLockScreen';
import { storage } from '../utils/secureStorage';
import { BiometricScope, isBiometricEnabled } from '../utils/biometricAuth';

// Re-lock an opted-in session after returning from background for 2+ minutes.
const LOCK_AFTER_BACKGROUND_MS = 2 * 60 * 1000;

// Root navigation ref — lets code outside any screen component (e.g. the
// push-notification tap handler in App.tsx, which fires from an OS event,
// not a user gesture inside a mounted screen) navigate anywhere in the app.
// Typed `any` deliberately — this app doesn't declare a global
// ReactNavigation.RootParamList (nested tab/stack route names are looked up
// dynamically throughout the codebase via `useRoute<any>()`), so a strict
// param list here would fight the existing untyped navigation pattern.
export const navigationRef = createNavigationContainerRef<any>();

export default function RootNavigator() {
  const { isAuthenticated, isLoading, user, member, logout } = useAuth();
  const { isAdminAuthenticated, isLoading: isAdminLoading, adminUser, adminLogout } = useAdminAuth();
  const { scheme, colors } = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [biometricChecked, setBiometricChecked] = useState(false);
  const [isBiometricLocked, setIsBiometricLocked] = useState(false);
  const backgroundedAt = useRef<number | null>(null);

  const activeScope: BiometricScope | null = isAdminAuthenticated
    ? 'admin'
    : isAuthenticated
      ? 'member'
      : null;

  const baseNavTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...baseNavTheme,
    colors: {
      ...baseNavTheme.colors,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  // Check if onboarding was already shown
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const val = await storage.getItem('onboardingComplete');
        setShowOnboarding(val !== 'true');
      } catch {
        setShowOnboarding(true);
      }
    };
    checkOnboarding();
  }, []);

  // Check on cold launch whether the active session opted into biometric lock.
  useEffect(() => {
    if (isLoading || isAdminLoading) return;
    if (!activeScope) {
      setIsBiometricLocked(false);
      setBiometricChecked(true);
      return;
    }

    let cancelled = false;
    setBiometricChecked(false);
    isBiometricEnabled(activeScope)
      .then((enabled) => {
        if (!cancelled) {
          setIsBiometricLocked(enabled);
          setBiometricChecked(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsBiometricLocked(false);
          setBiometricChecked(true);
        }
      });

    return () => { cancelled = true; };
  }, [isLoading, isAdminLoading, activeScope]);

  // Re-lock when returning from background after LOCK_AFTER_BACKGROUND_MS.
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        if (backgroundedAt.current === null) backgroundedAt.current = Date.now();
        return;
      }
      if (nextState === 'active' && backgroundedAt.current !== null) {
        const elapsed = Date.now() - backgroundedAt.current;
        backgroundedAt.current = null;
        if (activeScope && elapsed >= LOCK_AFTER_BACKGROUND_MS) {
          const enabled = await isBiometricEnabled(activeScope).catch(() => false);
          if (enabled) setIsBiometricLocked(true);
        }
      }
    });
    return () => sub.remove();
  }, [activeScope]);

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      {showSplash ? (
        <AnimatedSplash onFinish={() => setShowSplash(false)} />
      ) : showOnboarding === null || isLoading || isAdminLoading || !biometricChecked ? (
        <LoadingScreen />
      ) : showOnboarding ? (
        <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
      ) : activeScope && isBiometricLocked ? (
        <BiometricLockScreen
          scope={activeScope}
          displayName={activeScope === 'admin' ? adminUser?.username : (user?.name || member?.name)}
          onUnlocked={() => setIsBiometricLocked(false)}
          onFallbackLogout={activeScope === 'admin' ? adminLogout : logout}
        />
      ) : isAdminAuthenticated ? (
        // Admin (staff) and member sessions are independent auth systems.
        // If both happen to be logged in at once (unlikely — separate login
        // flows), the admin stack takes precedence since staff access is the
        // more privileged/intentional session.
        <AdminStack />
      ) : isAuthenticated ? (
        <>
          <MainTabs />
          <WelcomeModal />
        </>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
