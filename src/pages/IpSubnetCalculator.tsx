import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { calculateSubnet } from "@/lib/ipSubnetCore";

const IpSubnetCalculator: React.FC = () => {
  const [input, setInput] = useState("192.168.1.10/24");
  const result = useMemo(() => calculateSubnet(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["unix-timestamp-converter", "number-base-converter", "url-parser"].includes(t.slug)
  );

  const rows = "error" in result ? [] : ([
    ["Network address", result.network],
    ["Broadcast address", result.broadcast ?? "not applicable on /31"],
    ["First usable host", result.firstHost],
    ["Last usable host", result.lastHost],
    ["Usable hosts", result.hostCount.toLocaleString()],
    ["Total addresses", result.totalAddresses.toLocaleString()],
    ["Netmask", result.netmask],
    ["Wildcard mask", result.wildcard],
    ["Address class", result.ipClass],
    ["Address scope", result.scope],
  ] as const);

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="ip-subnet-calculator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">IP Subnet Calculator</h1>
        <p className="mb-6 text-muted-foreground">
          IPv4 CIDR calculations — network, broadcast, host ranges, masks. IPv4 only; IPv6 subnetting
          is a different model and intentionally out of scope.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="cidr-input" className="mb-1 block text-sm font-medium">CIDR notation</label>
            <input
              id="cidr-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="192.168.1.10/24"
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {["192.168.1.10/24", "10.0.0.0/8", "172.16.5.4/12", "192.168.1.5/30", "8.8.8.8/32"].map((ex) => (
                <button key={ex} type="button" onClick={() => setInput(ex)}
                  className="rounded-md border px-2 py-1 font-mono text-xs hover:bg-muted">
                  {ex}
                </button>
              ))}
            </div>

            {"error" in result ? (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            ) : (
              <>
                {result.note && (
                  <p role="status" className="mt-3 text-sm text-amber-700 dark:text-amber-400">{result.note}</p>
                )}
                <div className="mt-4 overflow-x-auto" tabIndex={0}>
                  <table className="w-full text-sm" data-testid="subnet-results">
                    <tbody>
                      {rows.map(([label, value]) => (
                        <tr key={label} className="border-b last:border-0">
                          <td className="py-1.5 pr-4 text-muted-foreground">{label}</td>
                          <td className="py-1.5 font-mono">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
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

export default IpSubnetCalculator;
