import React, { useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { hashBuffer, verifyChecksum, ALGORITHM_INFO, type HashAlgorithm } from "@/lib/fileChecksumCore";

const FileChecksumVerifier: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>("SHA-256");
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number; hex: string } | null>(null);
  const [expected, setExpected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const relatedTools = webTools.filter((t) =>
    ["hash-generator", "password-generator", "text-diff"].includes(t.slug)
  );

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setError(null);
    setFileInfo(null);
    try {
      const buf = await f.arrayBuffer();
      const hex = await hashBuffer(buf, algorithm);
      setFileInfo({ name: f.name, size: f.size, hex });
    } catch (e) {
      setError(`Could not hash the file: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const verification = fileInfo && expected.trim()
    ? verifyChecksum(expected, fileInfo.hex, algorithm)
    : null;

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="file-checksum-verifier" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">File Checksum Verifier</h1>
        <p className="mb-6 text-muted-foreground">
          Hash files locally in your browser — nothing uploads. Paste the published checksum to verify
          a download. {ALGORITHM_INFO[algorithm].note} Browser memory is the practical large-file limit
          because WebCrypto hashes the whole file at once.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Hash algorithm">
              {(Object.keys(ALGORITHM_INFO) as HashAlgorithm[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={algorithm === a}
                  onClick={() => { setAlgorithm(a); setFileInfo(null); }}
                  className={`rounded-md border px-3 py-1.5 font-mono text-sm ${
                    algorithm === a ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>

            <label htmlFor="file-input" className="mb-1 block text-sm font-medium">File</label>
            <input
              id="file-input"
              type="file"
              onChange={(e) => onFile(e.target.files?.[0])}
              className="block w-full text-sm file:mr-3 file:rounded-md file:border file:px-3 file:py-1.5 file:text-sm hover:file:bg-muted"
            />
            {busy && <p role="status" className="mt-2 text-sm text-muted-foreground">Hashing…</p>}
            {error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

            {fileInfo && (
              <div className="mt-4 space-y-2">
                <p className="text-sm text-muted-foreground">
                  {fileInfo.name} — {(fileInfo.size / 1024).toFixed(1)} KiB
                </p>
                <label htmlFor="checksum-actual" className="block text-sm font-medium">Computed {algorithm}</label>
                <input
                  id="checksum-actual"
                  readOnly
                  value={fileInfo.hex}
                  className="w-full rounded-md border bg-muted/40 px-3 py-2 font-mono text-xs"
                  data-testid="checksum-output"
                />

                <label htmlFor="checksum-expected" className="block text-sm font-medium">Expected checksum (paste the published one)</label>
                <input
                  id="checksum-expected"
                  value={expected}
                  onChange={(e) => setExpected(e.target.value)}
                  placeholder="paste published checksum…"
                  className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs"
                  spellCheck={false}
                />
                {verification && (
                  <>
                    {!verification.expectedLengthOk && (
                      <p role="alert" className="mt-1 text-sm text-amber-600 dark:text-amber-400">
                        The pasted text does not look like a {algorithm} hex digest ({ALGORITHM_INFO[algorithm].bits / 4} hex chars expected).
                      </p>
                    )}
                    <div
                      className={`mt-2 rounded-md border px-3 py-2 text-sm font-medium ${
                        verification.matches
                          ? "border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
                          : "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                      }`}
                      data-testid="checksum-verdict"
                    >
                      {verification.matches ? "Checksums match — file is intact" : "Checksums do not match"}
                    </div>
                  </>
                )}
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

export default FileChecksumVerifier;
