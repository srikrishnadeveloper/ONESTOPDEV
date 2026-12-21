import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeIpv6 } from "@/lib/ipv6Core";

const EXAMPLES = [
  "2001:0db8:0000:0000:0000:0000:0000:0001",
  "fe80::1",
  "::ffff:192.168.0.1",
  "::",
  "2001:db8:3c4d:15::1a2b:3c4f",
];

const RANGE_LABELS: Record<string, string> = {
  unicast: "Global unicast",
  linkLocal: "Link-local",
  multicast: "Multicast",
  loopback: "Loopback",
  unspecified: "Unspecified",
  ipv4Mapped: "IPv4-mapped",
  rfc6145: "IPv4/IPv6 translation (RFC 6145)",
  uniqueLocal: "Unique local (ULA)",
};

const Ipv6Tool: React.FC = () => {
  const [input, setInput] = useState(EXAMPLES[0]);
  const result = useMemo(() => analyzeIpv6(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["ip-subnet-calculator", "punycode-converter", "url-parser"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="ipv6-canonical-tool" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">IPv6 Canonical Tool</h1>
        <p className="mb-6 text-muted-foreground">
          Validate IPv6 addresses and convert between compressed (RFC 5952 canonical) and
          expanded forms, with address-type classification. Powered by ipaddr.js.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="ipv6-input" className="mb-1 block text-sm font-medium">IPv6 address</label>
            <input
              id="ipv6-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="2001:db8::1"
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" onClick={() => setInput(ex)}
                  className="rounded-md border px-2 py-1 font-mono text-xs hover:bg-muted">
                  {ex.length > 24 ? ex.slice(0, 24) + "…" : ex}
                </button>
              ))}
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.canonical && (
              <div className="mt-4 space-y-3" data-testid="ipv6-output">
                <div>
                  <p className="text-sm font-medium">Canonical (RFC 5952 compressed)</p>
                  <p className="mt-1 rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm" data-testid="ipv6-canonical">
                    {result.canonical}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Expanded</p>
                  <p className="mt-1 rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{result.expanded}</p>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <p><span className="font-medium">Type:</span> {RANGE_LABELS[result.range || ""] || result.range}</p>
                  {result.isIpv4Embedded && <p><span className="font-medium">IPv4-embedded:</span> yes</p>}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <h2 className="sr-only">Related tools</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {relatedTools.map((tool) => (
            <WebToolCard key={tool.id} {...tool} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default Ipv6Tool;
