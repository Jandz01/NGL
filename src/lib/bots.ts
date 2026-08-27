/**
 * Chỉ chặn crawler / link-preview thật.
 * Không chặn Instagram/Facebook in-app browser của người dùng thật.
 */
const BOT_PATTERN =
  /googlebot|bingbot|yandexbot|baiduspider|duckduckbot|facebookexternalhit|facebot|meta-externalagent|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp(?!.*iphone)|applebot|bingpreview|semrush|ahrefs|mj12bot|dotbot|bytespider|gptbot|claudebot|perplexitybot|bytespider|petalbot|amazonbot|ia_archiver|embedly|quora link preview|pinterest\/\d|redditbot|instagram.*crawler|headlesschrome|phantomjs|puppeteer|playwright|scrapy|python-requests|go-http-client|curl\/|wget\//i;

export function isBotUserAgent(ua?: string | null) {
  if (!ua) return false;
  const lower = ua.toLowerCase();

  // Người dùng thật trong app IG / FB / Threads
  if (
    /instagram \d/i.test(ua) ||
    /fbav|fban|fb_iab/i.test(ua) ||
    /threads/i.test(ua)
  ) {
    return false;
  }

  return BOT_PATTERN.test(lower);
}
