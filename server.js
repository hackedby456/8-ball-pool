import "dotenv/config";
import express from "express";
import dns from "node:dns/promises";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8787);
const HOST = "127.0.0.1";
const allowedHosts = new Set(
  (process.env.ALLOWED_HOSTS || "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean)
);

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.static(path.join(__dirname, "public")));

function isPrivateAddress(address) {
  const version = net.isIP(address);
  if (version === 4) {
    const parts = address.split(".").map(Number);
    return parts[0] === 10 ||
      parts[0] === 127 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168) ||
      parts[0] === 0;
  }
  if (version === 6) {
    const value = address.toLowerCase();
    return value === "::1" || value === "::" ||
      value.startsWith("fc") || value.startsWith("fd") ||
      value.startsWith("fe80:") || value.startsWith("::ffff:127.");
  }
  return true;
}

function checkTarget(raw) {
  let target;
  try { target = new URL(raw); } catch { throw new Error("Enter a valid full URL."); }
  if (!["http:", "https:"].includes(target.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }
  if (target.username || target.password) throw new Error("URLs containing credentials are not allowed.");
  const hostname = target.hostname.toLowerCase();
  if (!allowedHosts.has(hostname)) {
    throw new Error(`Host "${hostname}" is not allowlisted. Add it to ALLOWED_HOSTS in .env.`);
  }
  if (net.isIP(hostname)) throw new Error("IP-address targets are not allowed.");
  return target;
}

async function checkPublicDns(hostname) {
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  if (!records.length || records.some((record) => isPrivateAddress(record.address))) {
    throw new Error("This host resolves to a private or reserved network address.");
  }
}

function proxyUrl(url) {
  return "/proxy?url=" + encodeURIComponent(url);
}

function rewriteHtml(html, baseUrl) {
  const attrPattern = /\b(src|href|action|poster|data)\s*=\s*(["'])(.*?)\2/gi;
  let output = html.replace(attrPattern, (whole, attr, quote, value) => {
    const trimmed = value.trim();
    if (!trimmed || /^(#|data:|blob:|javascript:|mailto:|tel:)/i.test(trimmed)) return whole;
    try {
      const absolute = new URL(trimmed, baseUrl).toString();
      return `${attr}=${quote}${proxyUrl(absolute)}${quote}`;
    } catch { return whole; }
  });
  output = output.replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi, (whole, quote, value) => {
    const trimmed = value.trim();
    if (!trimmed || /^(data:|blob:|#)/i.test(trimmed)) return whole;
    try { return `url("${proxyUrl(new URL(trimmed, baseUrl).toString())}")`; }
    catch { return whole; }
  });
  output = output.replace(/<head([^>]*)>/i, (match) =>
    match + '<meta name="referrer" content="no-referrer">');
  return output;
}

app.get("/api/config", (_req, res) => {
  res.json({ allowedHosts: [...allowedHosts], configured: allowedHosts.size > 0 });
});

app.all("/proxy", async (req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) {
    return res.status(405).send("Only GET and HEAD requests are supported by this local proxy.");
  }
  if (!allowedHosts.size) {
    return res.status(503).send("No allowed hosts configured. Follow the README setup steps.");
  }

  let target;
  try {
    target = checkTarget(String(req.query.url || ""));
    await checkPublicDns(target.hostname);
  } catch (error) {
    return res.status(400).type("text/plain").send(error.message);
  }

  try {
    let upstream;
    let current = target;
    for (let hop = 0; hop <= 5; hop++) {
      await checkPublicDns(current.hostname);
      upstream = await fetch(current, {
        method: req.method,
        redirect: "manual",
        headers: { "User-Agent": "ProjectEZ-Local-Embed-Proxy/1.0", "Accept": req.get("accept") || "*/*" },
        signal: AbortSignal.timeout(20000)
      });
      if (![301, 302, 303, 307, 308].includes(upstream.status)) break;
      const location = upstream.headers.get("location");
      if (!location || hop === 5) return res.status(502).send("Redirect limit reached.");
      current = new URL(location, current);
      checkTarget(current.toString());
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const body = req.method === "HEAD" ? null : await upstream.arrayBuffer();
    res.status(upstream.status);
    res.setHeader("Content-Type", contentType);
    for (const header of ["cache-control", "last-modified", "etag", "content-language", "content-security-policy", "x-frame-options"]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }

    if (body && /text\/html/i.test(contentType)) {
      return res.send(rewriteHtml(Buffer.from(body).toString("utf8"), current.toString()));
    }
    if (body && /text\/css/i.test(contentType)) {
      const css = Buffer.from(body).toString("utf8").replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi, (whole, quote, value) => {
        if (/^(data:|blob:|#)/i.test(value)) return whole;
        try { return `url("${proxyUrl(new URL(value, current).toString())}")`; } catch { return whole; }
      });
      return res.send(css);
    }
    if (body) return res.send(Buffer.from(body));
    return res.end();
  } catch (error) {
    return res.status(502).type("text/plain").send("Proxy request failed: " + error.message);
  }
});

app.listen(PORT, HOST, () => {
  console.log(`ProjectEZ is running at http://localhost:${PORT}`);
  console.log(allowedHosts.size
    ? `Allowed hosts: ${[...allowedHosts].join(", ")}`
    : "No allowed hosts yet. Add ALLOWED_HOSTS to .env before using the proxy.");
});