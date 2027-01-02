// src/components/common/FirebaseRecaptcha.tsx
import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, TouchableOpacity, BackHandler, Keyboard } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../theme/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { OtpSession, OtpView } from '../../utils/otpSession';

export interface FirebaseRecaptchaProps {
  onEvent: (event: any) => void;
  isVisible: boolean;
  onClose?: () => void;
}

export interface FirebaseRecaptchaRef {
  injectMessage: (data: any) => void;
}

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const HTML_CONTENT = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <style>
    body, html {
      margin: 0; padding: 0; width: 100%; height: 100%;
      background-color: #0f172a;
      display: flex; justify-content: center; align-items: center;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #recaptcha-container {
      transform: scale(1.1);
      transform-origin: center;
      margin: auto;
    }
    #status-text {
      position: absolute;
      bottom: 20px;
      font-size: 14px;
      color: #94a3b8;
      text-align: center;
      width: 100%;
    }
  </style>
  <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js"></script>
</head>
<body>
  <div id="recaptcha-container"></div>
  <div id="status-text">Verifying connection...</div>

  <script>
    function sendToRN(data) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(data));
      }
    }

    let confirmationResult = null;
    let auth = null;

    function setStatus(text) {
      document.getElementById('status-text').innerText = text;
    }

    window.onerror = function(message, source, lineno, colno, error) {
      sendToRN({ type: 'error', message: message + " (line " + lineno + ")" });
      return true;
    };

    // Listen for messages from React Native.
    // react-native-webview delivers postMessage() on "window" on iOS but
    // only on "document" on Android, so both must be registered.
    function handleRNMessage(event) {
      if (typeof event.data !== 'string') return;
      
      let data;
      try {
        data = JSON.parse(event.data);
      } catch (err) {
        // Silently ignore parse errors for third-party or iframe internal messages
        return;
      }
      
      if (!data || !['init', 'sendOtp', 'verifyOtp'].includes(data.type)) {
        return;
      }

      try {
        if (data.type === 'init') {
          if (!window.firebase || !window.firebase.auth) {
            sendToRN({ type: 'error' });
            return;
          }
          setStatus('Initializing verification...');
          const config = data.config;
          const app = firebase.initializeApp(config);
          auth = firebase.auth(app);

          window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
            size: data.recaptchaSize || 'invisible',
            callback: function(token) {
              sendToRN({ type: 'recaptchaSolved', token: token });
              setStatus('Sending security confirmation...');
            },
            'expired-callback': function() {
              sendToRN({ type: 'recaptchaExpired' });
              setStatus('Security verification expired. Try again.');
            }
          });
          
          sendToRN({ type: 'ready' });
          setStatus('');
        } else if (data.type === 'sendOtp') {
          setStatus('Requesting verification SMS...');
          const phoneNumber = data.phoneNumber;
          auth.signInWithPhoneNumber(phoneNumber, window.recaptchaVerifier)
            .then(function(result) {
              confirmationResult = result;
              sendToRN({ type: 'otpSent' });
              setStatus('SMS sent successfully!');
            })
            .catch(function(err) {
              sendToRN({ type: 'sendOtpError', message: err.message, code: err.code });
              setStatus('Failed to send SMS.');
            });
        } else if (data.type === 'verifyOtp') {
          setStatus('Verifying security code...');
          const code = data.code;
          if (!confirmationResult) {
            sendToRN({ type: 'verifyOtpError', message: 'Verification session expired. Please request a new code.' });
            setStatus('Session expired.');
            return;
          }
          confirmationResult.confirm(code)
            .then(async function(userCredential) {
              setStatus('Code accepted! Authenticating...');
              const idToken = await userCredential.user.getIdToken();
              sendToRN({ type: 'otpVerified', idToken: idToken });
            })
            .catch(function(err) {
              sendToRN({ type: 'verifyOtpError', message: err.message, code: err.code });
              setStatus('Incorrect code.');
            });
        }
      } catch (err) {
        sendToRN({ type: 'error', message: 'Exception: ' + err.message });
      }
    }

    document.addEventListener('message', handleRNMessage);
    window.addEventListener('message', handleRNMessage);
  </script>
</body>
</html>
`;

export const FirebaseRecaptcha = forwardRef<FirebaseRecaptchaRef, FirebaseRecaptchaProps>(
  ({ onEvent, isVisible, onClose }, ref) => {
    const { colors } = useTheme();
    const { lang, t } = useLanguage();
    const fontFamily = lang === 'od' ? 'NotoSansOriya' : undefined;
    const fontFamilyBold = lang === 'od' ? 'NotoSansOriya-Bold' : undefined;
    const webViewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
      injectMessage: (data: any) => {
        webViewRef.current?.postMessage(JSON.stringify(data));
      },
    }));

    // Replaces Modal's onRequestClose now that this renders as a persistent
    // overlay instead of a Modal (see rendering note below).
    useEffect(() => {
      if (!isVisible || !onClose) return;
      Keyboard.dismiss();
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        onClose();
        return true;
      });
      return () => sub.remove();
    }, [isVisible, onClose]);

    const handleMessage = (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        onEvent(data);
      } catch (err) {
        console.error('[RECAPTCHA] Failed to parse WebView message:', err);
      }
    };

    const handleLoad = () => {
      // Send init config to WebView
      webViewRef.current?.postMessage(
        JSON.stringify({
          type: 'init',
          config: firebaseConfig,
          recaptchaSize: 'invisible',
        })
      );
    };

    // Deliberately NOT using RN's <Modal> here: Modal tears down its native
    // content entirely when `visible` goes false, which would destroy the
    // WebView (and with it, Firebase's in-page `confirmationResult`) right
    // after the OTP is sent — before the user ever gets to verify it. This
    // overlay stays mounted between the send and verify steps.
    return (
      <View
        pointerEvents={isVisible ? 'auto' : 'none'}
        accessibilityElementsHidden={!isVisible}
        importantForAccessibility={isVisible ? 'auto' : 'no-hide-descendants'}
        style={[
          StyleSheet.absoluteFillObject,
          styles.container,
          { opacity: isVisible ? 1 : 0, zIndex: isVisible ? 999 : -1 },
        ]}
      >
        <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {/* WebView container */}
          <View style={styles.webViewContainer}>
            <WebView
              ref={webViewRef}
              source={{
                html: HTML_CONTENT,
                baseUrl: 'https://nikhila-odisha-pandara-samaja.firebaseapp.com', // Match authorized domain
              }}
              onMessage={handleMessage}
              onLoad={handleLoad}
              onError={() => onEvent({ type: 'error' })}
              onRenderProcessGone={() => onEvent({ type: 'error' })}
              onContentProcessDidTerminate={() => onEvent({ type: 'error' })}
              style={styles.webView}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              originWhitelist={['*']}
              mixedContentMode="always"
            />
          </View>

          {/* Loading Indicator / Help text */}
          <View style={[styles.loadingContainer, { borderTopColor: colors.border }]}>
            <ActivityIndicator size="large" color={colors.primaryLight} />
            <Text style={[styles.text, { color: colors.text, fontFamily: fontFamilyBold }]}>
              {t('common', 'securityCheckTitle')}
            </Text>
            <Text style={[styles.subtext, { color: colors.textMuted, fontFamily }]}>
              {t('common', 'securityCheckMessage')}
            </Text>
            {onClose && (
              <TouchableOpacity
                onPress={onClose}
                style={[styles.cancelButton, { backgroundColor: colors.border }]}
              >
                <Text style={[styles.cancelText, { color: colors.text, fontFamily }]}>{t('common', 'cancel')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }
);

// Mount only for an explicit Firebase login. A restored session needs no
// WebView, remote SDK download or network alert, even on an offline launch.
export function usePhoneVerification() {
  const { lang } = useLanguage();
  const language = useRef(lang);
  language.current = lang;
  const ref = useRef<FirebaseRecaptchaRef>(null);
  const [view, setView] = useState<OtpView | null>(null);
  const [session] = useState(() => new OtpSession(
    setView,
    data => ref.current?.injectMessage(data),
    issue => ({
      connection: ['Check your internet connection and try again.', 'ଇଣ୍ଟରନେଟ୍ ସଂଯୋଗ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।'],
      invalid: ['Incorrect OTP. Check the code and try again.', 'ଭୁଲ OTP। କୋଡ୍ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।'],
      expired: ['Please request a new OTP.', 'ଦୟାକରି ନୂଆ OTP ପାଇଁ ଅନୁରୋଧ କରନ୍ତୁ।'],
      cancelled: ['Verification cancelled.', 'ଯାଞ୍ଚ ବାତିଲ ହୋଇଛି।'],
      limited: ['Too many attempts. Please try again later.', 'ଅନେକ ଥର ଚେଷ୍ଟା କରିଛନ୍ତି। ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।'],
      busy: ['Verification is already in progress.', 'ଯାଞ୍ଚ ଚାଲୁଛି।'],
    })[issue][language.current === 'od' ? 1 : 0],
  ));
  useEffect(() => () => session.reset(), [session]);
  const overlay = view && (
    <FirebaseRecaptcha
      key={view.id}
      ref={ref}
      isVisible={view.visible}
      onEvent={event => session.receive(view.id, event)}
      onClose={() => session.reset()}
    />
  );
  return { session, overlay };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Fixed dark scrim behind the modal — intentionally not theme-dependent (matches other modal backdrops in the app).
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '100%',
    // backgroundColor/borderColor set inline from theme colors
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  webViewContainer: {
    width: '100%',
    height: 480,
    flexShrink: 1,
    // Matches the WebView's own hardcoded dark HTML background (out of scope to theme) to avoid a color flash while it loads.
    backgroundColor: '#0f172a',
  },
  webView: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loadingContainer: {
    padding: 24,
    alignItems: 'center',
    borderTopWidth: 1,
    // borderTopColor set inline from theme colors
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
  },
  subtext: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
  cancelButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
