// Helpers for the in-app article reader.

// Only normal web pages may open inside the reader. Links that try to start
// another app (intent:, market:, mailto: ...) are blocked.
export function isWebUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

// "www.nasa.gov" from "https://www.nasa.gov/news/story", or null if the
// address is not a web page.
export function hostOf(url: string): string | null {
  const match = /^https?:\/\/([^/?#:]+)/i.exec(url.trim());
  return match ? match[1].toLowerCase() : null;
}

// How wide the loading bar should be, as a whole percent from 0 to 100.
// WebView reports progress from 0 to 1; anything else is clamped.
export function progressPercent(progress: number): number {
  if (!Number.isFinite(progress)) {
    return 0;
  }
  return Math.round(Math.min(1, Math.max(0, progress)) * 100);
}
