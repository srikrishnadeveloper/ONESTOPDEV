// MIME type lookup over mime-db — the canonical IANA-derived dataset that
// express, nginx configs, and the mime-types/mime node libraries all consume.
// The battle-tested value here is the DATA (thousands of registered types,
// constantly updated); lookup itself is a plain dictionary operation, and
// using the data directly avoids mime-types' node-only path dependency in
// browser bundles (its path.extname import crashes vite client builds).

import mimeDb from "mime-db";

export interface MimeResult {
  output?: string;
  error?: string;
  charset?: string;
}

type MimeEntry = {
  source?: string;
  charset?: string;
  compressible?: boolean;
  extensions?: string[];
};

const db = mimeDb as unknown as Record<string, MimeEntry>;

// Charset resolution mirrors mime-types' charset() exactly (verified against
// its source): the db field wins; absent that, text/* defaults to UTF-8;
// anything else has no default charset.
function charsetFor(type: string): string | undefined {
  const entry = db[type];
  if (entry?.charset) return entry.charset;
  if (/^text\//i.test(type)) return "UTF-8";
  return undefined;
}

// extension -> type index, built once from the dataset. First registration
// wins for shared extensions, matching mime-types' canonical behavior.
const extIndex = new Map<string, string>();
for (const [type, entry] of Object.entries(db)) {
  for (const ext of entry.extensions || []) {
    if (!extIndex.has(ext)) extIndex.set(ext, type);
  }
}

export function lookupByExtension(input: string): MimeResult {
  const cleaned = input.trim().replace(/^\./, "").toLowerCase();
  if (!cleaned) return { error: "Enter a file extension (e.g. pdf, .webp)" };
  if (!/^[a-z0-9][a-z0-9-]*$/.test(cleaned)) {
    return { error: "Extensions contain only letters, digits and dashes" };
  }
  const type = extIndex.get(cleaned);
  if (!type) {
    return { error: `No known MIME type for ".${cleaned}" — it may be unregistered or application-specific` };
  }
  const entry = db[type];
  return { output: type, charset: charsetFor(type) };
}

export function lookupByMimeType(input: string): MimeResult {
  const cleaned = input.trim().toLowerCase().split(";")[0].trim();
  if (!cleaned) return { error: "Enter a MIME type (e.g. application/json)" };
  if (!/^[a-z0-9][a-z0-9!#$&^_+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/.test(cleaned)) {
    return { error: "MIME types look like type/subtype — e.g. image/png" };
  }
  const entry = db[cleaned];
  if (!entry || !entry.extensions || entry.extensions.length === 0) {
    return { error: `No registered extension for "${cleaned}" — the type may be valid but unregistered in mime-db` };
  }
  return { output: entry.extensions[0], charset: charsetFor(cleaned) };
}
