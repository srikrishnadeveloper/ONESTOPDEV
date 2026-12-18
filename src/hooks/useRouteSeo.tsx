import { useEffect } from "react";
import { useLocation } from "react-router-dom";

interface SeoEntry {
  title: string;
  description: string;
}

const SITE = "One Stop Dev";

const SEO_BY_PATH: Record<string, SeoEntry> = {
  "/": {
    title: `${SITE} — Developer Tools and AI Resources`,
    description: "Fast, free developer tools, AI resources, API utilities, and productivity helpers for students and engineers.",
  },
  "/tools": { title: `Developer Utilities — ${SITE}`, description: "Free browser-based developer utilities: formatters, generators, validators, testers, and converters." },
  "/web-tools": { title: `Developer Utilities — ${SITE}`, description: "Free browser-based developer utilities: formatters, generators, validators, testers, and converters." },
  "/api-hub": { title: `API Hub — ${SITE}`, description: "Discover useful APIs for developers: free public APIs, documentation, and integration resources." },
  "/ai-hub": { title: `AI Tools Hub — ${SITE}`, description: "Curated AI tools for developers and creators: coding assistants, writing tools, and image generators." },
  "/dev-perks": { title: `Developer Perks — ${SITE}`, description: "Free developer perks, credits, and student discounts for software engineers." },
  "/developer-apis": { title: `Developer APIs — ${SITE}`, description: "Hand-picked developer APIs with docs, pricing, and integration notes." },
  "/documentation": { title: `Documentation — ${SITE}`, description: "Documentation and guides for One Stop Dev tools and services." },
  "/privacy-policy": { title: `Privacy Policy — ${SITE}`, description: "How One Stop Dev handles your data and privacy." },
  "/terms-of-service": { title: `Terms of Service — ${SITE}`, description: "Terms of service for using One Stop Dev." },
  "/login": { title: `Sign In — ${SITE}`, description: "Sign in to One Stop Dev." },
};

const toolName = (slug: string) =>
  slug
    .split("-")
    .map((word) => (word === "jsx" ? "JSX" : word === "api" ? "API" : word === "css" ? "CSS" : word === "html" ? "HTML" : word === "svg" ? "SVG" : word === "seo" ? "SEO" : word === "uuid" ? "UUID" : word === "json" ? "JSON" : word === "http" ? "HTTP" : word[0].toUpperCase() + word.slice(1)))
    .join(" ");

function seoForPath(pathname: string): SeoEntry {
  const direct = SEO_BY_PATH[pathname];
  if (direct) return direct;
  if (pathname.startsWith("/tools/")) {
    const slug = pathname.slice("/tools/".length);
    const name = toolName(slug);
    return {
      title: `${name} — Free Online Tool | ${SITE}`,
      description: `Free online ${name.toLowerCase()} tool. Fast, ad-free, and runs in your browser — part of One Stop Dev's developer toolkit.`,
    };
  }
  return SEO_BY_PATH["/"];
}

function setMetaDescription(content: string) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "description";
    document.head.appendChild(meta);
  }
  meta.content = content;
}

function setCanonical(pathname: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = `${window.location.origin}${pathname}`;
}

/** Keeps document title, meta description, and canonical URL in sync with the route. */
export function useRouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const seo = seoForPath(pathname);
    document.title = seo.title;
    setMetaDescription(seo.description);
    setCanonical(pathname);
  }, [pathname]);
}
