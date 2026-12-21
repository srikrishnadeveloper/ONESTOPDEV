// URL decomposer core. Uses the platform URL parser but goes further:
// query params become a table, malformed input is rejected honestly,
// and IDN/punycode hostnames are surfaced explicitly.

export interface ParsedUrl {
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  isIdn: boolean;
  params: { key: string; value: string }[];
  duplicateKeys: string[];
}

// URL components may contain percent bytes that do not form valid UTF-8.
// The platform parser accepts them; display decoding must not turn that valid
// URL into a renderer crash. Undecodable bytes stay percent-encoded instead.
function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseUrl(input: string): ParsedUrl | { error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { error: 'Enter a URL to parse.' };
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { error: 'Not a valid absolute URL — include the scheme, e.g. https://example.com/path' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { error: `Only http/https URLs are supported (got ${url.protocol}).` };
  }

  const params: { key: string; value: string }[] = [];
  const keyCount = new Map<string, number>();
  url.searchParams.forEach((value, key) => {
    params.push({ key, value });
    keyCount.set(key, (keyCount.get(key) ?? 0) + 1);
  });
  const duplicateKeys = [...keyCount.entries()].filter(([, n]) => n > 1).map(([k]) => k);

  return {
    protocol: url.protocol.replace(/:$/, ''),
    username: safeDecodeURIComponent(url.username),
    password: safeDecodeURIComponent(url.password),
    hostname: url.hostname,
    port: url.port || (url.protocol === 'https:' ? '443 (default)' : '80 (default)'),
    pathname: url.pathname,
    search: url.search,
    hash: url.hash ? safeDecodeURIComponent(url.hash.slice(1)) : '',
    origin: url.origin,
    isIdn: url.hostname.includes('xn--'),
    params,
    duplicateKeys,
  };
}

export function buildUrl(parts: {
  protocol: string;
  hostname: string;
  port?: string;
  pathname?: string;
  params?: { key: string; value: string }[];
  hash?: string;
}): string | { error: string } {
  if (!parts.hostname.trim()) return { error: 'Hostname is required.' };
  const proto = parts.protocol.replace(/:?$/, '');
  if (proto !== 'http' && proto !== 'https') return { error: 'Protocol must be http or https.' };
  try {
    const url = new URL(`${proto}://${parts.hostname.trim()}`);
    if (parts.port && !/^\d+$/.test(parts.port)) return { error: 'Port must be numeric.' };
    if (parts.port && Number(parts.port) > 65535) return { error: 'Port must be between 0 and 65535.' };
    if (parts.port) url.port = parts.port;
    if (parts.pathname) {
      url.pathname = parts.pathname.startsWith('/') ? parts.pathname : `/${parts.pathname}`;
    }
    for (const { key, value } of parts.params ?? []) {
      if (key) url.searchParams.append(key, value);
    }
    if (parts.hash) url.hash = parts.hash;
    return url.toString();
  } catch {
    return { error: 'These parts do not form a valid URL.' };
  }
}
