// src/api/client.ts
import axios from 'axios';
import { API_URL, STORAGE_KEYS } from '../config/constants';
import { storage } from '../utils/secureStorage';

const client = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// In-memory JWT cache to avoid hitting Android Keystore / SecureStore disk I/O
// on every single API request. Updated by AuthContext and cleared on 401/logout.
let cachedPortalToken: string | null | undefined = undefined;

export const setCachedPortalToken = (token: string | null) => {
  cachedPortalToken = token;
  // Axios snapshots defaults synchronously when a request is created. In
  // particular, logout can revoke this device's push token and immediately
  // clear local auth without stripping the JWT from that one request.
  if (token) client.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete client.defaults.headers.common.Authorization;
};

export const isCurrentPortalToken = (token: string) => token === cachedPortalToken;

// Only requests made before auth restoration need a storage read. Never
// restore an old token over a logout or a new login that completed meanwhile.
client.interceptors.request.use(async (config) => {
  const token = await storage.getItem(STORAGE_KEYS.PORTAL_TOKEN);
  if (cachedPortalToken === undefined) setCachedPortalToken(token);
  if (token && isCurrentPortalToken(token)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, undefined, { runWhen: () => cachedPortalToken === undefined });

// Login failures and late responses from an old session must not cancel
// a new OTP or log out a different member. AuthProvider owns local cleanup.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && cachedPortalToken &&
        error.config?.headers?.Authorization === `Bearer ${cachedPortalToken}`) {
      setCachedPortalToken(null);
      authEventEmitter.emit('logout');
    }
    return Promise.reject(error);
  }
);

class SimpleEventEmitter {
  private listeners: { [event: string]: Function[] } = {};

  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  emit(event: string, ...args: any[]) {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach(cb => cb(...args));
  }
}

export const authEventEmitter = new SimpleEventEmitter();

export default client;


