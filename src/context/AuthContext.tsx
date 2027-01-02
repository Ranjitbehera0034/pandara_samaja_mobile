// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { STORAGE_KEYS } from '../config/constants';
import { storage } from '../utils/secureStorage';
import { Member, LoggedUser } from '../types';
import client, { authEventEmitter, isCurrentPortalToken, setCachedPortalToken } from '../api/client';
import { usePhoneVerification } from '../components/common/FirebaseRecaptcha';
import { registerForPushNotificationsAsync, clearPushToken } from '../utils/pushNotifications';
import { clearBiometricLock } from '../utils/biometricAuth';

interface AuthContextType {
  member: Member | null;
  user: LoggedUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  // Step 1: send OTP. Returns { useFirebase, devOtp }
  requestOtp: (membershipNo: string, mobile: string) => Promise<{ useFirebase: boolean; devOtp?: string }>;
  // Step 2: verify OTP (Fast2SMS path)
  verifyOtp: (membershipNo: string, mobile: string, otp: string) => Promise<void>;
  // Step 2b: verify Firebase OTP path (takes OTP code directly)
  verifyFirebaseOtp: (membershipNo: string, mobile: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  // Updates the locally-cached profile photo (member + logged-in user) after
  // a successful upload, without waiting for the next silent refresh.
  updateProfilePhoto: (url: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [member, setMember] = useState<Member | null>(null);
  const [user, setUser] = useState<LoggedUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { session, overlay } = usePhoneVerification();

  // Load persisted auth on app start
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const [savedMember, savedUser, savedToken] = await Promise.all([
          storage.getItem(STORAGE_KEYS.PORTAL_MEMBER),
          storage.getItem(STORAGE_KEYS.PORTAL_USER),
          storage.getItem(STORAGE_KEYS.PORTAL_TOKEN),
        ]);

        if (savedMember) setMember(JSON.parse(savedMember));
        if (savedUser) setUser(JSON.parse(savedUser));
        setCachedPortalToken(savedToken);
        if (savedToken) setToken(savedToken);
      } catch (e) {
        console.error('[AUTH] Failed to load stored auth:', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadAuth();
  }, []);

  // Silently refresh the session on every app launch — this, plus a
  // long-lived token on the backend, is what makes login "stay logged in
  // indefinitely" rather than expiring on a fixed timer. Runs after the UI
  // is already up so it doesn't add startup latency; only forces logout if
  // the refresh explicitly fails (banned/deleted member, truly invalid
  // token) — a real network hiccup just leaves the existing token in place
  // to retry next launch.
  useEffect(() => {
    if (isLoading || !token) return;
    let cancelled = false;

    client.post('/portal/refresh')
      .then(async (res) => {
        if (cancelled || !res.data?.success || !isCurrentPortalToken(token)) return;
        const newToken = res.data.token;
        setCachedPortalToken(newToken);
        setToken(newToken);
        await storage.setItem(STORAGE_KEYS.PORTAL_TOKEN, newToken);
        if (cancelled || !isCurrentPortalToken(newToken)) return;

        // The backend now also returns fresh member data (family_members,
        // profile_photo_url, etc.) alongside the token — keep the stored
        // member object current instead of only ever refreshing the JWT.
        if (res.data.member) {
          setMember(res.data.member);
          await storage.setItem(STORAGE_KEYS.PORTAL_MEMBER, JSON.stringify(res.data.member));
          if (cancelled || !isCurrentPortalToken(newToken)) return;
        }
        // loggedInUser reflects the SPECIFIC logged-in person (name/photo),
        // which for a non-head family member differs from `member` (the
        // household record) — without this, a family member's own avatar
        // could only ever change via their own device's upload, never pick
        // up an admin-side edit or a change made from another device.
        if (res.data.loggedInUser) {
          setUser(res.data.loggedInUser);
          await storage.setItem(STORAGE_KEYS.PORTAL_USER, JSON.stringify(res.data.loggedInUser));
        }
      })
      .catch((err) => {
        // The interceptor already handles 401 for the active session.
        if (!cancelled && err?.response?.status === 403 && isCurrentPortalToken(token)) {
          void clearLocalSession();
        }
        // Any other error (offline, 5xx) — keep the existing token, try again next launch.
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  // Register this device's push token on every app launch where a session
  // is already restored (not just right after a fresh login below) — quiet,
  // best-effort, never blocks or shows an error (see pushNotifications.ts).
  useEffect(() => {
    if (isLoading || !token) return;
    registerForPushNotificationsAsync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  // Listen for forced logout event from API interceptor
  useEffect(() => {
    const handleForcedLogout = () => {
      // The JWT has expired. Another authenticated request would also fail.
      void clearLocalSession();
    };
    authEventEmitter.on('logout', handleForcedLogout);
    return () => {
      authEventEmitter.off('logout', handleForcedLogout);
    };
  }, []);

  const handleLoginSuccess = async (data: any) => {
    const memberData = data.member;
    const userData = data.loggedInUser || { name: memberData.name, relation: 'Head' };
    const jwtToken = data.token;

    setCachedPortalToken(jwtToken);
    setMember(memberData);
    setUser(userData);
    setToken(jwtToken);

    await Promise.all([
      storage.setItem(STORAGE_KEYS.PORTAL_MEMBER, JSON.stringify(memberData)),
      storage.setItem(STORAGE_KEYS.PORTAL_USER, JSON.stringify(userData)),
      storage.setItem(STORAGE_KEYS.PORTAL_TOKEN, jwtToken),
    ]);

    // Fire-and-forget — quietly register this device for push notifications
    // right after login. Never blocks the login flow and never surfaces an
    // error (permission denied is a normal outcome, not a bug).
    registerForPushNotificationsAsync();
  };

  // Step 1: Request OTP (Checks credentials on backend, then starts Firebase if needed)
  const requestOtp = async (membershipNo: string, mobile: string) => {
    const response = await client.post('/portal/login', {
      membership_no: membershipNo.trim(),
      mobile: mobile.replace(/\D/g, ''),
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to request verification session');
    }

    // In development mode, standard OTP bypass is available
    if (response.data.devOtp) {
      return { useFirebase: false, devOtp: response.data.devOtp };
    }

    await session.send(mobile);
    return { useFirebase: true };
  };

  // Step 2a: Verify OTP (Fast2SMS / Dev bypass path)
  const verifyOtp = async (membershipNo: string, mobile: string, otp: string) => {
    const response = await client.post('/portal/verify-otp', {
      membership_no: membershipNo.trim(),
      mobile: mobile.replace(/\D/g, ''),
      otp: otp.trim(),
    });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Invalid OTP');
    }
    await handleLoginSuccess(response.data);
  };

  // Step 2b: Verify Firebase OTP path (uses WebView transaction)
  const verifyFirebaseOtp = async (membershipNo: string, mobile: string, otp: string) => {
    const idToken = await session.verify(otp);
    const response = await client.post('/portal/login/firebase', {
      idToken,
      membership_no: membershipNo.trim(),
      mobile: mobile.replace(/\D/g, ''),
    });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Firebase login verification failed on server');
    }
    await handleLoginSuccess(response.data);
  };

  const clearLocalSession = async () => {
    session.reset();
    setCachedPortalToken(null);
    setMember(null);
    setUser(null);
    setToken(null);
    await Promise.all([
      storage.removeItem(STORAGE_KEYS.PORTAL_TOKEN),
      storage.removeItem(STORAGE_KEYS.PORTAL_MEMBER),
      storage.removeItem(STORAGE_KEYS.PORTAL_USER),
      clearBiometricLock('member'),
    ]);
  };

  const logout = async () => {
    // Only a voluntary logout can still authenticate this best-effort
    // cleanup. Start it with the current JWT without waiting on the network.
    if (token && isCurrentPortalToken(token)) void clearPushToken();
    await clearLocalSession();
  };

  const updateProfilePhoto = async (url: string) => {
    const updatedMember = member ? { ...member, profile_photo_url: url } : member;
    const updatedUser = user ? { ...user, profile_photo_url: url } : user;
    setMember(updatedMember);
    setUser(updatedUser);
    await Promise.all([
      updatedMember ? storage.setItem(STORAGE_KEYS.PORTAL_MEMBER, JSON.stringify(updatedMember)) : Promise.resolve(),
      updatedUser ? storage.setItem(STORAGE_KEYS.PORTAL_USER, JSON.stringify(updatedUser)) : Promise.resolve(),
    ]);
  };

  return (
    <AuthContext.Provider value={{
      member,
      user,
      token,
      isLoading,
      isAuthenticated: !!member && !!token,
      requestOtp,
      verifyOtp,
      verifyFirebaseOtp,
      logout,
      updateProfilePhoto,
    }}>
      {children}
      {overlay}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
