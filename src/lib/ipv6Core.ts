// IPv6 address canonicalization over ipaddr.js — battle-tested parsing with
// exact RFC 5952 canonical text output. Hand-rolled IPv6 compression is a
// classic trap: the longest-run tie rule, the single-group compression ban,
// and embedded IPv4 forms all have spec-mandated behavior.

import ipaddr from "ipaddr.js";

export interface Ipv6Info {
  canonical?: string;   // RFC 5952 compressed form
  expanded?: string;    // full 8-group form
  range?: string;       // ipaddr.js classification (unicast/linkLocal/...)
  isIpv4Embedded?: boolean;
  error?: string;
}

export function analyzeIpv6(input: string): Ipv6Info {
  const trimmed = input.trim();
  if (!trimmed) return { error: "Enter an IPv6 address (e.g. 2001:db8::1)" };
  // Zone ids (fe80::1%eth0) are RFC 6874 link-local scoping notation — not
  // part of the 128-bit address, but valid input. ipaddr.js accepts and
  // preserves them through canonicalization (verified, pinned in tests).
  if (!ipaddr.IPv6.isValid(trimmed)) {
    return { error: "Not a valid IPv6 address. IPv4 addresses and hostnames are out of scope for this tool." };
  }
  try {
    const parsed = ipaddr.IPv6.parse(trimmed);
    const canonical = parsed.toRFC5952String();
    const expanded = parsed.toNormalizedString();
    return {
      canonical,
      expanded,
      range: parsed.range(),
      // RFC 5952 §5 recommends mixed notation for embedded IPv4; the library
      // renders hex groups instead — the expanded form shows it either way.
      isIpv4Embedded: expanded.startsWith("0:0:0:0:0:ffff:"),
    };
  } catch (e) {
    return { error: `Cannot parse: ${(e as Error).message}` };
  }
}
