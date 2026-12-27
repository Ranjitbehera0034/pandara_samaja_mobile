// src/utils/secureStorage.ts
// Secrets/JWTs ALWAYS stay encrypted in OS Keystore / Keychain (SecureStore).
// Large non-secret cached JSON objects (member/user profiles with family lists)
// exceed Android SecureStore's 2048-byte limit, so they are stored inside the
// app's private sandbox directory via expo-file-system with transparent one-time
// migration from SecureStore so existing logged-in users are never signed out.
import * as SecureStore from 'expo-secure-store';
import { Directory, File, Paths } from 'expo-file-system';

const LARGE_CACHE_KEYS = new Set([
  'portalMember',
  'portalUser',
  'adminUser',
]);

const getCacheDir = (): Directory => new Directory(Paths.document, 'pandara_cache');

const getCacheFile = (key: string): File => {
  const safeName = key.replace(/[^a-zA-Z0-9_-]/g, '_');
  return new File(getCacheDir(), `${safeName}.json`);
};

const ensureCacheDir = (): void => {
  const dir = getCacheDir();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
};

export const storage = {
  getItem: async (key: string): Promise<string | null> => {
    if (LARGE_CACHE_KEYS.has(key)) {
      try {
        const file = getCacheFile(key);
        if (file.exists) {
          return await file.text();
        }
        // One-time seamless migration for sessions stored before this change
        const legacyValue = await SecureStore.getItemAsync(key);
        if (legacyValue !== null) {
          try {
            ensureCacheDir();
            file.write(legacyValue);
            SecureStore.deleteItemAsync(key).catch(() => {});
          } catch {
            // Non-fatal: still return the legacy value cleanly
          }
          return legacyValue;
        }
        return null;
      } catch {
        // Fallback to SecureStore if filesystem is unavailable
      }
    }

    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    if (LARGE_CACHE_KEYS.has(key)) {
      try {
        ensureCacheDir();
        getCacheFile(key).write(value);
        // Clean up any stale SecureStore copy so it stops triggering warnings
        SecureStore.deleteItemAsync(key).catch(() => {});
        return;
      } catch (e) {
        if (__DEV__) console.warn('File cache setItem fallback:', e);
      }
    }

    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      console.error('SecureStore setItem error:', e);
    }
  },

  removeItem: async (key: string): Promise<void> => {
    if (LARGE_CACHE_KEYS.has(key)) {
      try {
        const file = getCacheFile(key);
        if (file.exists) {
          file.delete();
        }
      } catch (e) {
        if (__DEV__) console.warn('File cache removeItem error:', e);
      }
    }

    try {
      await SecureStore.deleteItemAsync(key);
    } catch (e) {
      console.error('SecureStore removeItem error:', e);
    }
  },
};
