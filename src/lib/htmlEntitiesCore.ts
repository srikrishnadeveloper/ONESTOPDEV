// HTML entity encode/decode with lossless round-trip guarantee for valid input.
// Encode is text → entities; decode uses the complete semicolon-terminated
// HTML named-reference table plus HTML numeric-reference replacement rules.

import { decodeHTMLStrict } from 'entities';

const NAMED_ENCODE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export type EncodeMode = 'minimal' | 'numeric' | 'all';

export function encodeEntities(input: string, mode: EncodeMode = 'minimal'): string {
  let out = '';
  // spread iterates by code point, not UTF-16 unit — astral characters survive intact
  for (const ch of input) {
    if (NAMED_ENCODE[ch] !== undefined) {
      out += NAMED_ENCODE[ch];
    } else if (mode === 'numeric' && ch.codePointAt(0)! > 127) {
      out += `&#${ch.codePointAt(0)};`;
    } else if (mode === 'all' && ch !== '\n' && ch !== '\t' && ch !== ' ') {
      out += `&#${ch.codePointAt(0)};`;
    } else {
      out += ch;
    }
  }
  return out;
}

export function decodeEntities(input: string): string {
  return decodeHTMLStrict(input);
}

const ENTITY_CANDIDATE_RE = /&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g;

// Unknown references stay literal. Malformed numeric scalar values follow the
// HTML replacement rules instead of being silently passed through as if valid.
export function analyzeEntities(input: string): { entities: number; unknown: number; replaced: number; decoded: string } {
  let entities = 0;
  let unknown = 0;
  let replaced = 0;
  for (const [candidate] of input.matchAll(ENTITY_CANDIDATE_RE)) {
    entities++;
    const decodedCandidate = decodeHTMLStrict(candidate);
    if (decodedCandidate === candidate) unknown++;
    if (!candidate.includes('\ufffd') && decodedCandidate.includes('\ufffd')) replaced++;
  }
  return { entities, unknown, replaced, decoded: decodeHTMLStrict(input) };
}
