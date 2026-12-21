
import type { LucideIconName } from "@/lib/lucideIcons";

export interface WebTool {
  id: string;
  name: string;
  description: string;
  slug: string;
  tags: string[];
  icon: LucideIconName;
  url?: string;
}

export const webToolsTags = [
  "CSS",
  "HTML",
  "JavaScript",
  "SEO",
  "Utilities",
  "Formatters",
  "Generators",
  "DevOps",
  "Design",
  "Performance",
  "Text",
  "Images"
];

export const webTools: WebTool[] = [
  {
    id: "tool-1",
    name: "CSS Flexbox Playground",
    description: "Visualize and learn how Flexbox works with interactive examples.",
    slug: "flexbox-playground",
    tags: ["CSS", "Layout", "Design"],
    icon: "Layout"
  },
  {
    id: "tool-2",
    name: "Color Palette Generator",
    description: "Create beautiful color palettes for your web projects.",
    slug: "color-palette",
    tags: ["CSS", "Design", "Generators"],
    icon: "Palette"
  },
  {
    id: "tool-7",
    name: "CSS Grid Generator",
    description: "Build and export CSS grid layouts with a visual editor.",
    slug: "grid-generator",
    tags: ["CSS", "Generators", "Design"],
    icon: "Grid"
  },
  {
    id: "tool-3",
    name: "JSON Formatter & Validator",
    description: "Format, validate, and analyze JSON with syntax highlighting.",
    slug: "json-formatter",
    tags: ["JavaScript", "Formatters", "Utilities"],
    icon: "Code"
  },
  {
    id: "tool-14",
    name: "HTML Validator",
    description: "Validate your HTML code against W3C standards and identify common errors.",
    slug: "html-validator",
    tags: ["HTML", "Validation", "Utilities"],
    icon: "FileCode"
  },
  {
    id: "tool-4",
    name: "Regex Tester",
    description: "Test and debug regular expressions with real-time highlighting.",
    slug: "regex-tester",
    tags: ["JavaScript", "Utilities", "DevOps"],
    icon: "Search"
  },
  {
    id: "tool-6",
    name: "Meta Tag Generator",
    description: "Generate HTML meta tags for better SEO and social sharing.",
    slug: "meta-tag-generator",
    tags: ["HTML", "SEO", "Generators"],
    icon: "Code"
  },
  {
    id: "tool-8",
    name: "HTTP Status Code Reference",
    description: "Quick reference guide for HTTP status codes and their meanings.",
    slug: "http-status-codes",
    tags: ["DevOps", "Utilities"],
    icon: "Server"
  },
  {
    id: "tool-9",
    name: "Markdown Preview",
    description: "Write and preview Markdown with real-time rendering.",
    slug: "markdown-preview",
    tags: ["Formatters", "Utilities"],
    icon: "FileText"
  },
  {
    id: "tool-12",
    name: "CSS Animation Generator",
    description: "Create and export CSS animations with a visual timeline.",
    slug: "css-animation-generator",
    tags: ["CSS", "Generators", "Design"],
    icon: "Zap"
  },
  {
    id: "tool-13",
    name: "CSS Formatter",
    description: "Format and beautify your CSS code or minify it for production.",
    slug: "css-formatter",
    tags: ["CSS", "Formatters", "Utilities"],
    icon: "Code"
  },
  {
    id: "tool-15",
    name: "JavaScript Minifier",
    description: "Minify JavaScript code to reduce file size and improve loading speed.",
    slug: "javascript-minifier",
    tags: ["JavaScript", "Performance", "Utilities"],
    icon: "Code"
  },
  {
    id: "tool-16",
    name: "HTML to JSX Converter",
    description: "Convert HTML code to React JSX syntax with automatic fixes for classes and self-closing tags.",
    slug: "html-to-jsx",
    tags: ["HTML", "JavaScript", "React", "Utilities"],
    icon: "Code2"
  },
  {
    id: "tool-17",
    name: "Base64 Encoder/Decoder",
    description: "Encode text and files to Base64 format or decode Base64 strings back to their original form.",
    slug: "base64-encoder-decoder",
    tags: ["Utilities", "JavaScript", "DevOps"],
    icon: "FileCode"
  },
  {
    id: "tool-18",
    name: "Button Generator",
    description: "Create customized buttons with live preview and get the HTML & CSS code.",
    slug: "button-generator",
    tags: ["CSS", "HTML", "Design", "Generators"],
    icon: "Square"
  },
  {
    id: "tool-20",
    name: "SVG Wave Generator",
    description: "Create customizable SVG wave patterns for website backgrounds and dividers.",
    slug: "svg-wave-generator",
    tags: ["CSS", "SVG", "Design", "Generators"],
    icon: "Waves"
  },
  {
    id: "tool-21",
    name: "CSS Gradient Generator",
    description: "Create beautiful linear and radial gradients with a visual editor.",
    slug: "css-gradient-generator",
    tags: ["CSS", "Design", "Generators"],
    icon: "Palette"
  },
  {
    id: "tool-22",
    name: "Box Shadow Generator",
    description: "Design and customize CSS box shadows with live preview.",
    slug: "box-shadow-generator",
    tags: ["CSS", "Design", "Generators"],
    icon: "Square"
  },
  {
    id: "tool-23",
    name: "Text Shadow Generator",
    description: "Create and customize CSS text shadows with live preview and multiple shadow layers.",
    slug: "text-shadow-generator",
    tags: ["CSS", "Design", "Generators"],
    icon: "Type"
  },
  {
    id: "tool-24",
    name: "Border Radius Generator",
    description: "Create custom CSS border radius values for elements with live preview.",
    slug: "border-radius-generator",
    tags: ["CSS", "Design", "Generators"],
    icon: "SquareCode"
  },
  {
    id: "tool-25",
    name: "UUID Generator",
    description: "Generate random UUIDs (v4) for use in applications and databases.",
    slug: "uuid-generator",
    tags: ["JavaScript", "Utilities", "Generators"],
    icon: "Key"
  },
  {
    id: "tool-26",
    name: "Text Case Converter",
    description: "Convert text between different case formats including camelCase, PascalCase, and more.",
    slug: "text-case-converter",
    tags: ["Formatters", "Utilities", "Text"],
    icon: "Type"
  },
  {
    id: "tool-27",
    name: "Lorem Ipsum Generator",
    description: "Generate placeholder text for layouts, designs, and mockups in various formats.",
    slug: "lorem-ipsum-generator",
    tags: ["Text", "Content", "Generators", "Utilities"],
    icon: "FileText"
  },
  {
    id: "tool-29",
    name: "SEO Analyzer",
    description: "Analyze webpages for SEO issues and get actionable recommendations.",
    slug: "seo-analyzer",
    tags: ["SEO", "Performance", "Utilities"],
    icon: "Search"
  },
  {
    id: "tool-30",
    name: "CSS Float Helper",
    description: "Experiment with float-based layouts and generate CSS code with live preview.",
    slug: "css-float-helper",
    tags: ["CSS", "Layout", "Design", "Generators"],
    icon: "AlignLeft"
  },
  {
    id: "tool-31",
    name: "CSS Positioning Tool",
    description: "Visualize and experiment with CSS positioning types with drag-and-drop functionality.",
    slug: "css-positioning-tool",
    tags: ["CSS", "Layout", "Design"],
    icon: "Move"
  },
  {
    id: "tool-32",
    name: "API Request Tester",
    description: "Test API endpoints with custom methods, headers, parameters, and request bodies.",
    slug: "api-request-tester",
    tags: ["DevOps", "JavaScript", "Utilities"],
    icon: "Globe"
  },
  {
    id: "tool-33",
    name: "Image Compressor",
    description: "Compress JPEG, PNG, and WebP images locally in your browser.",
    slug: "image-compressor",
    tags: ["Images", "Performance", "Utilities"],
    icon: "Image"
  },
  {
    id: "tool-34",
    name: "Scrollbar Customizer",
    description: "Design custom CSS scrollbars with live preview and generated styles.",
    slug: "scrollbar-customizer",
    tags: ["CSS", "Design"],
    icon: "Move"
  },
  {
    id: "tool-35",
    name: "JWT Decoder",
    description: "Inspect the header, payload, and claims of a JSON Web Token locally in your browser.",
    slug: "jwt-decoder",
    tags: ["JavaScript", "Utilities", "DevOps"],
    icon: "KeyRound"
  },
  {
    id: "tool-36",
    name: "Cron Expression Explainer",
    description: "Understand what a cron schedule means and preview its next fire times.",
    slug: "cron-explainer",
    tags: ["DevOps", "Utilities"],
    icon: "Clock"
  },
  {
    id: "tool-38",
    name: "Unix Timestamp Converter",
    description: "Convert between unix timestamps and human dates, with timezone-honest output.",
    slug: "unix-timestamp-converter",
    tags: ["Utilities"],
    icon: "TimerReset"
  },
  {
    id: "tool-39",
    name: "Hash Generator",
    description: "SHA-1/256/384/512 digests computed entirely in your browser with honest byte accounting.",
    slug: "hash-generator",
    tags: ["Security", "Utilities"],
    icon: "Shield"
  },
  {
    id: "tool-40",
    name: "Password Generator",
    description: "Cryptographically secure passwords with honest entropy math — generated locally, never stored or transmitted",
    tags: ["security", "password", "generator"],
    slug: "password-generator",
    icon: "KeyRound",
    url: "/tools/password-generator",
  },
  {
    id: "tool-41",
    name: "URL Encoder / Decoder",
    description: "Percent-encode or decode URLs with the component-vs-full-URL distinction made explicit, malformed input honestly rejected",
    tags: ["url", "encoding", "utility"],
    slug: "url-encoder-decoder",
    icon: "Link",
    url: "/tools/url-encoder-decoder",
  },
  {
    id: "tool-42",
    name: "Number Base Converter",
    description: "Convert between binary, octal, decimal and hexadecimal — exact for 64-bit values where parseInt rounds",
    tags: ["math", "binary", "converter"],
    slug: "number-base-converter",
    icon: "Binary",
    url: "/tools/number-base-converter",
  },
  {
    id: "tool-45",
    name: "Chmod Calculator",
    description: "Octal, symbolic and checkbox views of unix file permissions including setuid, setgid and sticky bits",
    tags: ["chmod", "permissions", "unix", "linux"],
    slug: "chmod-calculator",
    icon: "Lock",
    url: "/tools/chmod-calculator",
  },
  {
    id: "tool-46",
    name: "Text Diff",
    description: "Line-by-line text comparison with exact LCS edit script, collapsible context and patch copy",
    tags: ["diff", "compare", "text", "merge"],
    slug: "text-diff",
    icon: "FileDiff",
    url: "/tools/text-diff",
  },
  {
    id: "tool-47",
    name: "Markdown Table Formatter",
    description: "Align GFM pipe tables into clean uniform columns with alignment markers and escaped pipes preserved",
    tags: ["markdown", "table", "format", "align"],
    slug: "markdown-table-formatter",
    icon: "AlignLeft",
    url: "/tools/markdown-table-formatter",
  },
  {
    id: "tool-48",
    name: "Invisible Character Inspector",
    description: "Reveal zero-width spaces, non-breaking spaces and control characters hiding in pasted text",
    tags: ["unicode", "debugging", "zero-width", "text"],
    slug: "invisible-char-inspector",
    icon: "ScanSearch",
    url: "/tools/invisible-char-inspector",
  },
  {
    id: "tool-49",
    name: "URL Parser",
    description: "Decompose a URL into protocol, credentials, port, path, query parameters and fragment with duplicate-key detection",
    tags: ["url", "parser", "debugging", "query"],
    slug: "url-parser",
    icon: "Link2",
    url: "/tools/url-parser",
  },
  {
    id: "tool-50",
    name: "CSS Unit Converter",
    description: "Convert between px, rem, viewport and absolute CSS length units with spec-exact math",
    tags: ["css", "units", "px", "rem", "converter"],
    slug: "css-unit-converter",
    icon: "Ruler",
    url: "/tools/css-unit-converter",
  },
  {
    id: "tool-51",
    name: "JSON Schema Inference",
    description: "Generate a draft-07 JSON Schema from example JSON with honest optional-key and type-widening semantics",
    tags: ["json", "schema", "validation", "api"],
    slug: "json-schema-infer",
    icon: "Braces",
    url: "/tools/json-schema-infer",
  },
  {
    id: "tool-52",
    name: "XML Formatter & Validator",
    description: "Validate and pretty-print XML with honest mixed-content preservation and parse error reporting",
    tags: ["xml", "formatter", "validator"],
    slug: "xml-formatter",
    icon: "FileCode",
    url: "/tools/xml-formatter",
  },
  {
    id: "tool-53",
    name: "Text Statistics",
    description: "Word counts, reading time and Flesch-Kincaid readability estimates with honest heuristic labeling",
    tags: ["text", "readability", "writing", "statistics"],
    slug: "text-statistics",
    icon: "FileText",
    url: "/tools/text-statistics",
  },
  {
    id: "tool-54",
    name: "HTML Entity Encoder / Decoder",
    description: "Spec-correct entity conversion — complete named, decimal and hex forms with unknown entities left literal",
    tags: ["html", "encoding", "entities", "converter"],
    slug: "html-entity-encoder",
    icon: "Code",
    url: "/tools/html-entity-encoder",
  },
  {
    id: "tool-55",
    name: "URL Slug Generator",
    description: "Titles to URL-safe slugs with correct Unicode — diacritic folding, Indic-script-safe, honest truncation",
    tags: ["url", "seo", "text", "slug"],
    slug: "slug-generator",
    icon: "Link",
    url: "/tools/slug-generator",
  },
  {
    id: "tool-56",
    name: "CSS Specificity Calculator",
    description: "(a,b,c) specificity per Selectors Level 4 — :where() zero rules, :is()/:not() max-argument exactness, per-token breakdown",
    tags: ["css", "specificity", "debugging", "validator"],
    slug: "specificity-calculator",
    icon: "Layers",
    url: "/tools/specificity-calculator",
  },
  {
    id: "tool-57",
    name: ":nth-child Tester",
    description: "Visual CSS nth-child selector tester — an+b parsing per Selectors Level 4 with plain-English explanations",
    tags: ["css", "selectors", "nth-child", "visual"],
    slug: "nth-child-tester",
    icon: "Layers",
    url: "/tools/nth-child-tester",
  },
  {
    id: "tool-58",
    name: "String Escape / Unescape",
    description: "Lossless JS/JSON string-literal and regex escaping — malformed sequences rejected with explanations, never guessed",
    tags: ["string", "escape", "encoding", "regex", "json"],
    slug: "string-escape-unescape",
    icon: "Code",
    url: "/tools/string-escape-unescape",
  },
  {
    id: "tool-59",
    name: "Semver Range Tester",
    description: "npm-style range satisfaction with correct prerelease precedence per semver.org — caret, tilde, wildcards, OR-chains",
    tags: ["semver", "versioning", "npm", "testing"],
    slug: "semver-range-tester",
    icon: "FileDiff",
    url: "/tools/semver-range-tester",
  },
  {
    id: "tool-60",
    name: "UTF-8 / Unicode Inspector",
    description: "Exact byte-level text encoding analysis — code points, UTF-8 hex/binary, surrogate-pair-honest UTF-16 units",
    tags: ["unicode", "utf-8", "encoding", "inspector"],
    slug: "utf8-inspector",
    icon: "Binary",
    url: "/tools/utf8-inspector",
  },
  {
    id: "tool-61",
    name: "CSS clamp() Generator",
    description: "Fluid sizing with exact slope-intercept math — verified at both viewport bounds, live width preview",
    tags: ["css", "clamp", "fluid", "typography", "responsive"],
    slug: "css-clamp-generator",
    icon: "Ruler",
    url: "/tools/css-clamp-generator",
  },
  {
    id: "tool-62",
    name: "Color-Blindness Simulator",
    description: "Palette preview through Machado (2009) matrices — protanopia, deuteranopia, tritanopia, achromatopsia",
    tags: ["color", "accessibility", "a11y", "vision", "simulator"],
    slug: "color-blindness-simulator",
    icon: "Palette",
    url: "/tools/color-blindness-simulator",
  },
  {
    id: "tool-63",
    name: "YAML ↔ JSON Converter",
    description: "js-yaml-backed conversion — multi-document honesty, exact error line/column, lossless round-trips for representable data",
    tags: ["yaml", "json", "converter", "config", "devops"],
    slug: "yaml-json-converter",
    icon: "FileCode",
    url: "/tools/yaml-json-converter",
  },
  {
    id: "tool-64",
    name: "Cubic-Bezier Visualizer",
    description: "CSS easing curves with exact Bernstein math — spec-valid x clamping, overshoot-capable, interactive progress probe",
    tags: ["css", "animation", "easing", "bezier", "visual"],
    slug: "cubic-bezier-visualizer",
    icon: "Brush",
    url: "/tools/cubic-bezier-visualizer",
  },
  {
    id: "tool-65",
    name: "HTML ↔ Markdown Converter",
    description: "marked + turndown with GFM tables — dropped-attribute honesty notes, structural round-trip for clean documents",
    tags: ["html", "markdown", "converter", "content"],
    slug: "html-markdown-converter",
    icon: "FileText",
    url: "/tools/html-markdown-converter",
  },
  {
    id: "tool-66",
    name: "Conventional Commit Validator",
    description: "Conventional Commits 1.0.0 validation — structural parsing, honest error/warning split, breaking-change detection",
    tags: ["git", "commits", "conventional", "validator"],
    slug: "conventional-commit-validator",
    icon: "Terminal",
    url: "/tools/conventional-commit-validator",
  },
  {
    id: "tool-67",
    name: "JSON Schema Validator",
    description: "ajv reference-implementation validation — all errors with exact document paths, honest schema/data error separation",
    tags: ["json", "schema", "validation", "ajv"],
    slug: "json-schema-validator",
    icon: "Shield",
    url: "/tools/json-schema-validator",
  },
  {
    id: "tool-68",
    name: "File Checksum Verifier",
    description: "Browser-local SHA verification with FIPS-correct digests — algorithm tradeoffs labeled honestly, nothing uploads",
    tags: ["checksum", "sha256", "verification", "security", "files"],
    slug: "file-checksum-verifier",
    icon: "Lock",
    url: "/tools/file-checksum-verifier",
  },
  {
    id: "tool-69",
    name: "SQL Formatter",
    description: "Multi-dialect SQL beautifier over the sql-formatter library — best-effort formatting with parse-error disclosure",
    tags: ["sql", "formatter", "database", "postgres", "mysql"],
    slug: "sql-formatter",
    icon: "Database",
    url: "/tools/sql-formatter",
  },
  {
    id: "tool-70",
    name: "Unicode Normalization Inspector",
    description: "NFC/NFD/NFKC/NFKD comparison with exact codepoint breakdowns — solve invisible string-mismatch bugs",
    tags: ["unicode", "normalization", "nfc", "nfd", "text"],
    slug: "unicode-normalization-inspector",
    icon: "Type",
    url: "/tools/unicode-normalization-inspector",
  },
  {
    id: "tool-71",
    name: "JSONPath Tester",
    description: "Goessner-style JSONPath evaluation via jsonpath-plus — concrete result paths, sandboxed filters, honest leniency disclosure",
    tags: ["json", "jsonpath", "query", "api"],
    slug: "jsonpath-tester",
    icon: "Search",
    url: "/tools/jsonpath-tester",
  },
  {
    id: "tool-72",
    name: "IP Subnet Calculator",
    description: "IPv4 CIDR math — network/broadcast/host ranges pinned to published reference values, RFC 3021 /31 honesty",
    tags: ["networking", "ip", "subnet", "cidr", "netmask"],
    slug: "ip-subnet-calculator",
    icon: "Globe",
    url: "/tools/ip-subnet-calculator",
  },
  {
    id: "tool-73",
    name: ".env Parser",
    description: "dotenv parsing with exact reference-library semantics — duplicate keys, dropped bare keys, invalid-line diagnostics",
    tags: ["dotenv", "env", "config", "parser", "devops"],
    slug: "dotenv-parser",
    icon: "FileText",
    url: "/tools/dotenv-parser",
  },
  {
    id: "tool-74",
    name: "Punycode / IDN Converter",
    description: "RFC 3492 internationalized domain conversion with structural DNS checks — per-label breakdown, round-trip verification",
    tags: ["punycode", "idn", "domain", "unicode", "dns"],
    slug: "punycode-converter",
    icon: "Languages",
    url: "/tools/punycode-converter",
  },
  {
    id: "tool-43",
    name: "Color Converter",
    description: "Convert colors between hex, RGB and HSL with CSS Color 4 math verified against the specification",
    tags: ["color", "css", "converter"],
    slug: "color-converter",
    icon: "Palette",
    url: "/tools/color-converter",
  },
  {
    id: "tool-44",
    name: "JSON ↔ CSV Converter",
    description: "Convert between JSON arrays and CSV with RFC 4180 quoting — ragged rows and nested values rejected honestly",
    tags: ["json", "csv", "converter"],
    slug: "json-csv-converter",
    icon: "FileCode",
    url: "/tools/json-csv-converter",
  },
  {
    id: "tool-37",
    name: "Color Contrast Checker",
    description: "WCAG contrast ratios for text and interface colors with pass/fail verdicts.",
    slug: "contrast-checker",
    tags: ["Design", "CSS", "Utilities"],
    icon: "Palette"
  }
];

