import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Có thể bật R2 incremental cache sau khi app ổn định
  // incrementalCache: r2IncrementalCache
});
