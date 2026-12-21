// IPv4 subnet calculations — pure logic, pinned against published reference
// values. IPv4 only: honest scope, IPv6 is a different beast and labeled as such.

export interface SubnetInfo {
  network: string;
  broadcast: string | null; // null on RFC 3021 /31 point-to-point links
  firstHost: string;
  lastHost: string;
  hostCount: number;        // usable hosts under the displayed RFC-aware semantics
  totalAddresses: number;
  netmask: string;
  wildcard: string;
  prefixLength: number;
  isPrivate: boolean; // RFC 1918 private ranges only — loopback/link-local are separate scopes
  scope: string;
  ipClass: string;
  note?: string;
}

function ipToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let out = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = parseInt(p, 10);
    if (n > 255) return null;
    // reject leading zeros — ambiguous octal interpretation historically
    if (p.length > 1 && p[0] === "0") return null;
    out = out * 256 + n;
  }
  return out >>> 0; // unsigned
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}

export function parseCidr(input: string): { ip: number; prefix: number } | { error: string } {
  const m = input.trim().match(/^(\S+)\/(\d{1,2})$/);
  if (!m) return { error: "Use CIDR notation: 192.168.1.10/24" };
  const ip = ipToInt(m[1]);
  if (ip === null) return { error: `"${m[1]}" is not a valid IPv4 address` };
  const prefix = parseInt(m[2], 10);
  if (prefix > 32) return { error: "Prefix length must be /0 through /32" };
  return { ip, prefix };
}

export function calculateSubnet(input: string): SubnetInfo | { error: string } {
  const parsed = parseCidr(input);
  if ("error" in parsed) return parsed;
  const { ip, prefix } = parsed;

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - prefix);

  let firstHost: string, lastHost: string, hostCount: number, note: string | undefined;
  if (prefix === 32) {
    firstHost = lastHost = intToIp(network);
    hostCount = 1;
    note = "/32 is a single-host route — network and broadcast are the same address.";
  } else if (prefix === 31) {
    firstHost = intToIp(network);
    lastHost = intToIp(broadcast);
    hostCount = 2;
    note = "/31 point-to-point links use both addresses per RFC 3021 — no broadcast.";
  } else {
    firstHost = intToIp((network + 1) >>> 0);
    lastHost = intToIp((broadcast - 1) >>> 0);
    hostCount = total - 2;
  }

  const firstOctet = network >>> 24;
  const secondOctet = (network >>> 16) & 255;
  const isPrivate =
    firstOctet === 10 ||
    (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
    (firstOctet === 192 && secondOctet === 168);
  const scope = isPrivate
    ? "private (RFC 1918)"
    : firstOctet === 169 && secondOctet === 254
      ? "link-local (RFC 3927)"
      : firstOctet === 127
        ? "loopback (RFC 1122)"
        : firstOctet >= 224 && firstOctet < 240
          ? "multicast"
          : firstOctet >= 240
            ? "reserved"
            : "public or otherwise unreserved";

  const ipClass =
    firstOctet < 128 ? "A" : firstOctet < 192 ? "B" : firstOctet < 224 ? "C" : firstOctet < 240 ? "D (multicast)" : "E (reserved)";

  return {
    network: intToIp(network),
    broadcast: prefix === 31 ? null : intToIp(broadcast),
    firstHost,
    lastHost,
    hostCount,
    totalAddresses: total,
    netmask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    prefixLength: prefix,
    isPrivate,
    scope,
    ipClass,
    ...(note ? { note } : {}),
  };
}
