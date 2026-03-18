import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import fs from "node:fs";

const CMS = process.env.NEXT_PUBLIC_CMS_BASE_URL;
const EXTRA = (process.env.NEXT_PUBLIC_CMS_IMAGE_HOSTS || process.env.CMS_IMAGE_HOSTS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

type RemotePattern = {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname: string;
};
let remotePatterns: RemotePattern[] = [];
let domains: string[] = [];

function addHostFromUrl(urlStr: string) {
  try {
    const u = new URL(urlStr);
    const protocol = (u.protocol.replace(":", "") as "http" | "https");
    const hostname = u.hostname;
    const port = u.port || undefined;
    remotePatterns.push({ protocol, hostname, pathname: "/uploads/**", ...(port ? { port } : {}) });
    domains.push(hostname);
  } catch { }
}

function addHost(hostStr: string) {
  if (/^https?:\/\//.test(hostStr)) {
    addHostFromUrl(hostStr);
    return;
  }
  const [hostname, port] = hostStr.split(":");
  if (!hostname) return;
  remotePatterns.push({ protocol: "http", hostname, pathname: "/uploads/**", ...(port ? { port } : {}) });
  domains.push(hostname);
}

if (CMS) addHostFromUrl(CMS);
EXTRA.forEach(addHost);

const pkgVersion = (() => {
  try {
    return JSON.parse(fs.readFileSync("./package.json", "utf-8")).version || "";
  } catch {
    return "";
  }
})();

const gitTag = (() => {
  try {
    return execSync("git describe --tags --always", { stdio: "pipe" }).toString().trim();
  } catch {
    return "";
  }
})();

const computedVersion = process.env.NEXT_PUBLIC_GIT_TAG || process.env.NEXT_PUBLIC_VERSION || gitTag || pkgVersion;

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
    domains: Array.from(new Set(domains)),
  },
  headers: async () => {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  allowedDevOrigins: ["127.0.0.1"],
  env: {
    NEXT_PUBLIC_GIT_TAG: computedVersion,
    NEXT_PUBLIC_VERSION: computedVersion,
  },
};

export default nextConfig;
