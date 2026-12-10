export interface Env {
  ASSETS: Fetcher;
  VITE_FIREBASE_API_KEY: string;
  VITE_FIREBASE_AUTH_DOMAIN: string;
  VITE_FIREBASE_PROJECT_ID: string;
  VITE_FIREBASE_APP_ID: string;
  READ_LIMITER: RateLimit;
  WRITE_LIMITER: RateLimit;
}
