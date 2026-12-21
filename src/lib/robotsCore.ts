// robots.txt testing over robots-parser — implements the REP (RFC 9309)
// matching semantics: longest-match precedence, group selection where a
// specific user-agent group replaces the wildcard group entirely, and
// Allow-over-Disallow on equal-length matches. Hand-rolled robots matchers
// get all three wrong.

import robotsParser from "robots-parser";

export interface RobotsTestResult {
  allowed?: boolean;
  error?: string;
  matchedLine?: number;
  sitemaps?: string[];
  crawlDelay?: number;
}

export function testRobots(
  robotsTxt: string,
  url: string,
  userAgent: string
): RobotsTestResult {
  if (!robotsTxt.trim()) return { error: "Paste a robots.txt file" };
  if (!url.trim()) return { error: "Enter a URL to test" };
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { error: "URL is not valid — include the scheme, e.g. https://example.com/page" };
  }
  try {
    const robots = robotsParser(`${parsedUrl.origin}/robots.txt`, robotsTxt);
    // The library returns true when disallowed, false/undefined when allowed.
    const disallowed = robots.isDisallowed(url, userAgent || "*") === true;
    const result: RobotsTestResult = {
      allowed: !disallowed,
      sitemaps: robots.getSitemaps(),
    };
    const delay = robots.getCrawlDelay(userAgent || "*");
    if (typeof delay === "number") result.crawlDelay = delay;
    return result;
  } catch (e) {
    return { error: `Cannot parse robots.txt: ${(e as Error).message}` };
  }
}

// Extract the user-agent groups present in the file so the UI can offer them
// as quick-pick chips — parsing the group structure is simple enough that a
// line scan is honest (no matching semantics involved).
export function listUserAgents(robotsTxt: string): string[] {
  const agents = new Set<string>();
  for (const line of robotsTxt.split("\n")) {
    const m = line.match(/^\s*user-agent:\s*(\S+)/i);
    if (m) agents.add(m[1]);
  }
  return [...agents];
}
