// User-Agent parsing over ua-parser-js — the maintained reference parser
// whose regex database is continuously updated for the long tail of real
// clients. Hand-rolled UA parsing is hopeless: tokens overlap, order is
// inconsistent, and vendors lie. The honest behavior is reporting unknowns
// rather than guessing.

import { UAParser } from "ua-parser-js";

export interface UaResult {
  browser?: string;
  browserVersion?: string;
  engine?: string;
  os?: string;
  osVersion?: string;
  device?: string;
  deviceVendor?: string;
  deviceModel?: string;
  cpu?: string;
  bot?: boolean;
  empty?: boolean;
}

export function parseUserAgent(ua: string): UaResult {
  const trimmed = ua.trim();
  if (!trimmed) return { empty: true };
  const p = new UAParser(trimmed).getResult();
  const join = (name?: string, version?: string) =>
    name ? (version ? `${name} ${version}` : name) : undefined;
  const deviceType = p.device.type; // mobile/tablet/wearable/smarttv/embedded/console — undefined means desktop-or-unknown
  return {
    browser: p.browser.name || undefined,
    browserVersion: p.browser.version || undefined,
    engine: join(p.engine.name, p.engine.version),
    os: p.os.name || undefined,
    osVersion: p.os.version || undefined,
    device: deviceType || undefined,
    deviceVendor: p.device.vendor || undefined,
    deviceModel: p.device.model || undefined,
    cpu: p.cpu.architecture || undefined,
    bot: /bot|crawler|spider|crawling/i.test(trimmed) || undefined,
  };
}
