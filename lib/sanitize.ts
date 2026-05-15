// Lightweight sanitizers for client use. These are intentionally simple
// and meant to prevent obvious issues when server-side sanitizers are not present.

export function sanitizeHTML(input: string) {
  if (!input) return '';
  // Remove script/style tags and on* attributes
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/on\w+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

export function sanitizeURL(url?: string) {
  if (!url) return '';
  try {
    const u = new URL(url, window.location.origin);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
    return '';
  } catch (err) {
    return '';
  }
}

export default { sanitizeHTML, sanitizeURL };
