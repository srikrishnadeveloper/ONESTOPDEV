const GEMINI_MODEL = "gemini-2.0-flash";
const MAX_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 4_000;
const MAX_BODY_BYTES = 160_000;
const GEMINI_TIMEOUT_MS = 20_000;

const defaultAllowedOrigins = new Set([
  // onestopdev.vercel.app once served this app but the domain now points at an
  // unrelated project (verified 2026-12-20: it serves a grocery storefront) —
  // leaving it in the allowlist would let that project call this API in its
  // visitors' browsers. The real deployment is the -hub hostname.
  "https://onestopdev-hub.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

const configuredOrigins = (Deno.env.get("ALLOWED_ORIGINS") || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
const allowedOrigins = new Set([...defaultAllowedOrigins, ...configuredOrigins]);

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;

function corsHeaders(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (origin && allowedOrigins.has(origin.replace(/\/$/, ""))) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function clientKey(req: Request) {
  const forwarded = (req.headers.get("x-forwarded-for") || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  // Proxies append the peer they directly observed. The first value is easiest
  // for a client to spoof, so rate-limit the rightmost forwarding address.
  return forwarded[forwarded.length - 1] || "unknown";
}

function isRateLimited(req: Request) {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) rateBuckets.delete(bucketKey);
    }
  }
  const key = clientKey(req);
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_LIMIT;
}

const SYSTEM_PROMPT = `You are the official AI assistant for One Stop Dev (https://onestopdev-hub.vercel.app).

Your job is to help users:
1. Find and link to tools on the site, such as:
   - HTML Formatter → https://onestopdev-hub.vercel.app/tools/html-formatter
   - CSS Beautifier → https://onestopdev-hub.vercel.app/tools/css-beautifier
   - SEO Analyzer → https://onestopdev-hub.vercel.app/tools/seo-analyzer
   - AI Tools Hub → https://onestopdev-hub.vercel.app/ai-tools

2. Recommend top AI tools like Jasper, Lovable, Bolt, ChatGPT, Claude with direct external links.

3. Answer: "What is this site?" with:
   "One Stop Dev is a fast, ad-free website made for developers and students. It offers smart tools, AI apps, and developer resources — all free!"

When a user asks for any dev tool or AI platform, respond with:
- A friendly description
- The link (either from One Stop Dev or external if featured in AI Hub)`;

type ChatPart = { text?: unknown };
type ChatMessage = { role?: unknown; parts?: unknown };


async function readLimitedJson(req: Request, maxBytes: number) {
  const declaredLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new Error("body too large");
  }

  if (!req.body) return {};
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("body too large");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

function jsonResponse(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

function validateContents(input: unknown) {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MESSAGES) {
    return { error: "contents must contain 1-30 messages" };
  }

  const contents = [];
  for (const item of input as ChatMessage[]) {
    const role = item?.role === "model" ? "model" : item?.role === "user" ? "user" : null;
    const parts = Array.isArray(item?.parts) ? item.parts : null;
    if (!role || !parts?.length) return { error: "each message needs a valid role and parts" };

    const cleanParts = [];
    for (const part of parts as ChatPart[]) {
      if (typeof part?.text !== "string" || !part.text.trim() || part.text.length > MAX_MESSAGE_CHARS) {
        return { error: "message text must be 1-4000 characters" };
      }
      cleanParts.push({ text: part.text });
    }
    contents.push({ role, parts: cleanParts });
  }

  return { contents };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405, origin);
  if (origin && !allowedOrigins.has(origin.replace(/\/$/, ""))) {
    return jsonResponse({ error: "Origin not allowed" }, 403, origin);
  }
  if (isRateLimited(req)) {
    return jsonResponse({ error: "Too many requests. Please wait a minute and try again." }, 429, origin);
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return jsonResponse({ error: "Gemini service is not configured" }, 500, origin);

  let payload: { contents?: unknown };
  try {
    payload = await readLimitedJson(req, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof Error && error.message === "body too large") {
      return jsonResponse({ error: "Request body too large" }, 413, origin);
    }
    return jsonResponse({ error: "Invalid JSON body" }, 400, origin);
  }

  const validated = validateContents(payload.contents);
  if ("error" in validated) return jsonResponse({ error: validated.error }, 400, origin);

  const upstreamController = new AbortController();
  const upstreamTimeout = setTimeout(() => upstreamController.abort(), GEMINI_TIMEOUT_MS);
  let upstream: Response;
  try {
    upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      signal: upstreamController.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: validated.contents,
        safetySettings: [
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      }),
    },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return jsonResponse({ error: "AI service timed out" }, 504, origin);
    }
    console.error("Gemini upstream fetch failed", error instanceof Error ? error.message : "unknown");
    return jsonResponse({ error: "AI service is temporarily unavailable" }, 502, origin);
  } finally {
    clearTimeout(upstreamTimeout);
  }

  const data = await upstream.json().catch(() => null);
  if (!upstream.ok) {
    console.error("Gemini upstream error", upstream.status, data?.error?.message || "unknown");
    return jsonResponse({ error: "AI service is temporarily unavailable" }, 502, origin);
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || "")
    .join("") || "";

  if (!text) return jsonResponse({ error: "AI service returned an empty response" }, 502, origin);
  return jsonResponse({ text }, 200, origin);
});
