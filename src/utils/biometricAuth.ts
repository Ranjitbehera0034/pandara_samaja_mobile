// src/utils/biometricAuth.ts
// Hardware-backed opt-in biometric unlock (Level 1 security).
//
// Security model:
// - First login on any device (and recovery after logout) ALWAYS uses OTP.
// - When opted in, a copy of the compact JWT is stored in a dedicated
//   SecureStore keychainService with `requireAuthentication: true` so the OS
//   Keystore / Keychain refuses to release it until fingerprint/face passes.
// - If the user changes/adds device biometrics, the OS invalidates the key;
//   we detect that cleanly and fall back to OTP login instead of trapping them.
// - Biometric data NEVER leaves the device or touches any backend server.
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { storage } from './secureStorage';

export type BiometricScope = 'member' | 'admin';

const BIOMETRIC_KEYCHAIN_SERVICE = 'pandara.biometric.v1';

const ENABLED_KEY: Record<BiometricScope, string> = {
  member: 'biometricLockEnabled_member',
  admin: 'biometricLockEnabled_admin',
};

const LOCKED_TOKEN_KEY: Record<BiometricScope, string> = {
  member: 'biometricToken_member',
  admin: 'biometricToken_admin',
};

export interface BiometricAvailability {
  available: boolean;
  hasHardware: boolean;
  isEnrolled: boolean;
  canSecureStoreAuth: boolean;
  biometricLabel: 'face' | 'fingerprint' | 'biometric';
}

export async function getBiometricAvailability(): Promise<BiometricAvailability> {
  try {
    const [hasHardware, isEnrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    const canSecureStoreAuth = SecureStore.canUseBiometricAuthentication();

    let biometricLabel: 'face' | 'fingerprint' | 'biometric' = 'biometric';
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      biometricLabel = 'fingerprint';
    } else if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      biometricLabel = 'face';
    }

    return {
      available: hasHardware && isEnrolled && canSecureStoreAuth,
      hasHardware,
      isEnrolled,
      canSecureStoreAuth,
      biometricLabel,
    };
  } catch {
    return {
      available: false,
      hasHardware: false,
      isEnrolled: false,
      canSecureStoreAuth: false,
      biometricLabel: 'biometric',
    };
  }
}

export async function isBiometricEnabled(scope: BiometricScope): Promise<boolean> {
  const val = await storage.getItem(ENABLED_KEY[scope]);
  return val === 'true';
}

/**
 * Prompts biometric verification and saves the compact JWT inside the OS
 * hardware-backed Keystore/Keychain (`requireAuthentication: true`).
 */
export async function enableBiometricLock(
  scope: BiometricScope,
  token: string,
  promptMessage: string
): Promise<{ ok: true } | { ok: false; reason: 'unavailable' | 'cancelled' | 'error' }> {
  const availability = await getBiometricAvailability();
  if (!availability.available || !token) {
    return { ok: false, reason: 'unavailable' };
  }

  try {
    const authRes = await LocalAuthentication.authenticateAsync({
      promptMessage,
      disableDeviceFallback: true,
      cancelLabel: 'Cancel',
    });
    if (!authRes.success) {
      return { ok: false, reason: 'cancelled' };
    }

    await SecureStore.setItemAsync(LOCKED_TOKEN_KEY[scope], token, {
      keychainService: BIOMETRIC_KEYCHAIN_SERVICE,
      requireAuthentication: true,
      authenticationPrompt: promptMessage,
      keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
    });
    await storage.setItem(ENABLED_KEY[scope], 'true');
    return { ok: true };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

/**
 * Updates the hardware-locked token after a silent JWT refresh (Android skips
 * writing when auth is needed silently — so we only overwrite when turning on
 * or right after an interactive biometric unlock).
 */
export async function refreshBiometricToken(
  scope: BiometricScope,
  token: string,
  promptMessage: string
): Promise<void> {
  try {
    const enabled = await isBiometricEnabled(scope);
    if (!enabled || !token) return;
    await SecureStore.setItemAsync(LOCKED_TOKEN_KEY[scope], token, {
      keychainService: BIOMETRIC_KEYCHAIN_SERVICE,
      requireAuthentication: true,
      authenticationPrompt: promptMessage,
      keychainAccessible: SecureStore.WHEN_PASSCODE_SET_THIS_DEVICE_ONLY,
    });
  } catch {
    // Non-fatal: next unlock still validates against the existing key
  }
}

/**
 * Verifies the user via OS hardware-backed Keystore/Keychain (`getItemAsync`
 * with `requireAuthentication: true`). Returns:
 * - `unlocked`: hardware released the stored token
 * - `invalidated`: biometrics changed on the phone or key was cleared — must re-login via OTP
 * - `cancelled`: user cancelled / failed prompt — stay on lock screen
 */
export async function unlockWithBiometrics(
  scope: BiometricScope,
  promptMessage: string
): Promise<{ status: 'unlocked'; token: string } | { status: 'invalidated' | 'cancelled' }> {
  try {
    const lockedToken = await SecureStore.getItemAsync(LOCKED_TOKEN_KEY[scope], {
      keychainService: BIOMETRIC_KEYCHAIN_SERVICE,
      requireAuthentication: true,
      authenticationPrompt: promptMessage,
    });

    if (!lockedToken) {
      return { status: 'invalidated' };
    }
    return { status: 'unlocked', token: lockedToken };
  } catch (err: any) {
    const msg = String(err?.message || '').toLowerCase();
    // Android KeyPermanentlyInvalidatedException / changed biometrics
    if (msg.includes('invalidat') || msg.includes('key') || msg.includes('permanently')) {
      return { status: 'invalidated' };
    }
    return { status: 'cancelled' };
  }
}

/**
 * Disables biometric lock after verifying the user (so someone holding an
 * unlocked phone cannot silently remove the lock).
 */
export async function disableBiometricLock(
  scope: BiometricScope,
  promptMessage: string
): Promise<{ ok: true } | { ok: false; reason: 'cancelled' }> {
  try {
    const authRes = await LocalAuthentication.authenticateAsync({
      promptMessage,
      disableDeviceFallback: true,
      cancelLabel: 'Cancel',
    });
    if (!authRes.success) {
      return { ok: false, reason: 'cancelled' };
    }
  } catch {
    // If hardware was removed/disabled, allow turning off cleanly
  }

  await clearBiometricLock(scope);
  return { ok: true };
}

/**
 * Unconditionally removes biometric lock state (called on Logout or when OS
 * invalidates the biometric key after fingerprint/face changes).
 */
export async function clearBiometricLock(scope: BiometricScope): Promise<void> {
  await Promise.all([
    storage.removeItem(ENABLED_KEY[scope]),
    SecureStore.deleteItemAsync(LOCKED_TOKEN_KEY[scope], {
      keychainService: BIOMETRIC_KEYCHAIN_SERVICE,
    }).catch(() => {}),
  ]);
}
