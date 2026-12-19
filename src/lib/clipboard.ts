/**
 * Honest clipboard copy. navigator.clipboard.writeText is a promise — fire-
 * and-forget callers celebrated "Copied!" even when the write was rejected
 * (permission denied, non-secure context, browser policy). Returns true only
 * when the copy actually completed; falls back to the legacy execCommand path
 * when the async API is unavailable.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
