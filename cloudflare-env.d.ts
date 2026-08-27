interface CloudflareEnv {
  DB: D1Database;
  MEDIA?: KVNamespace;
  AUTH_SECRET?: string;
  ASSETS?: Fetcher;
}
