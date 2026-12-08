/**
 * Strips garbled non-ASCII / Private Use Area / control characters
 * often produced by PDF icon fonts (e.g. FontAwesome glyphs).
 */
export function cleanSnippet(text) {
  if (!text) return '';
  let result = '';
  const str = String(text);
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    // Skip control chars except newline (10) and tab (9)
    if ((code < 32 && code !== 10 && code !== 9) || code === 127) {
      result += ' ';
      continue;
    }
    // Skip Private Use Area (U+E000–U+F8FF) & replacement char (U+FFFD)
    if ((code >= 0xe000 && code <= 0xf8ff) || code === 0xfffd) {
      result += ' ';
      continue;
    }
    result += str[i];
  }

  return result
    .replace(/[¶▯■□▪▫●○◆◇★☆♦♣♠♥]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Decodes email/sub from a Bearer JWT token for display in the header.
 */
export function getUserEmailFromToken(token) {
  if (!token) return null;
  if (token === 'DEMO_MODE_TOKEN') return 'demo@documind.ai';
  try {
    const raw = token.replace(/^Bearer\s+/i, '').trim();
    const parts = raw.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.email || payload.sub || null;
  } catch {
    return null;
  }
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
