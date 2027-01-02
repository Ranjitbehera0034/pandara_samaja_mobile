// One controller per login provider. A generation owns a single WebView and
// its in-page Firebase confirmationResult. Ignore events from older views.
export type OtpView = { id: number; visible: boolean };
type Issue = 'connection' | 'cancelled' | 'invalid' | 'expired' | 'limited' | 'busy';
type Pending =
  | { step: 'loading' | 'sending'; mobile: string; retried: boolean; resolve: () => void; reject: (e: Error) => void }
  | { step: 'verifying'; resolve: (idToken: string) => void; reject: (e: Error) => void };

export class OtpSession {
  private id = 0;
  private pending?: Pending;
  private timer?: ReturnType<typeof setTimeout>;
  private awaitingCode = false;

  constructor(
    private render: (view: OtpView | null) => void,
    private post: (message: object) => void,
    private describe: (issue: Issue) => string,
  ) {}

  private arm(ms: number) {
    clearTimeout(this.timer);
    const id = this.id;
    this.timer = setTimeout(() => this.receive(id, { type: 'error' }), ms);
  }

  private load() {
    this.render({ id: ++this.id, visible: true });
    this.arm(15000);
  }

  send(mobile: string) {
    if (this.pending) return Promise.reject(new Error(this.describe('busy')));
    this.awaitingCode = false;
    return new Promise<void>((resolve, reject) => {
      this.pending = { step: 'loading', mobile, retried: false, resolve, reject };
      this.load();
    });
  }

  verify(code: string) {
    if (this.pending) return Promise.reject(new Error(this.describe('busy')));
    if (!this.awaitingCode) return Promise.reject(new Error(this.describe('expired')));
    return new Promise<string>((resolve, reject) => {
      this.pending = { step: 'verifying', resolve, reject };
      this.arm(30000);
      this.post({ type: 'verifyOtp', code: code.trim() });
    });
  }

  reset(issue: Issue = 'cancelled') {
    clearTimeout(this.timer);
    this.id++;
    this.pending?.reject(new Error(this.describe(issue)));
    this.pending = undefined;
    this.awaitingCode = false;
    this.render(null);
  }

  receive(id: number, event: { type: string; code?: string; idToken?: string }) {
    if (id !== this.id) return;
    const request = this.pending;
    if (event.type === 'error' || event.type === 'recaptchaExpired') {
      // Retry loading the SDK once, never auto-send a second SMS.
      if (request?.step === 'loading' && !request.retried) {
        request.retried = true;
        this.load();
      } else if (request || this.awaitingCode) {
        this.reset(this.awaitingCode ? 'expired' : 'connection');
      }
      return;
    }
    if (!request) return;
    if (event.type === 'ready' && request.step === 'loading') {
      request.step = 'sending';
      this.arm(120000); // allow time for an interactive challenge
      this.post({ type: 'sendOtp', phoneNumber: '+91' + request.mobile.replace(/\D/g, '') });
    } else if (event.type === 'otpSent' && request.step === 'sending') {
      clearTimeout(this.timer);
      this.pending = undefined;
      this.awaitingCode = true;
      this.render({ id, visible: false });
      request.resolve();
    } else if (event.type === 'sendOtpError' && request.step === 'sending') {
      this.reset(event.code === 'auth/too-many-requests' ? 'limited' : 'connection');
    } else if (event.type === 'otpVerified' && request.step === 'verifying') {
      if (!event.idToken) return this.reset('expired');
      this.pending = undefined;
      this.reset();
      request.resolve(event.idToken);
    } else if (event.type === 'verifyOtpError' && request.step === 'verifying') {
      if (event.code === 'auth/invalid-verification-code' || event.code === 'auth/network-request-failed') {
        clearTimeout(this.timer);
        this.pending = undefined;
        request.reject(new Error(this.describe(event.code === 'auth/network-request-failed' ? 'connection' : 'invalid')));
      } else {
        this.reset(event.code === 'auth/too-many-requests' ? 'limited' : 'expired');
      }
    }
  }
}
