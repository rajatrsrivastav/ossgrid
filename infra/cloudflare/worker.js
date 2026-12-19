import { AwsClient } from "aws4fetch";
import manifest from "./keys.json" with { type: "json" };

const objects = new Set(manifest);
export function objectKey(path) {
  try {
    const key = decodeURIComponent(path.slice(1));
    if (objects.has(key)) return key;
    const index = key.replace(/\/?$/, "/").replace(/^\//, "") + "index.html";
    if (objects.has(index)) return index;
  } catch { /* Malformed path */ }
  return null;
}

// Reuse the original OSSGrid total. Never cache or retry a counter increment.
async function views(request, url) {
  const headers = { "Cache-Control": "no-store" };
  let increment = false;
  if (request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin) return new Response(null, { status: 403 });
    if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json" ||
        Number(request.headers.get("Content-Length")) > 128) return new Response(null, { status: 400 });
    const body = await request.json().catch(() => null);
    if (typeof body?.increment !== "boolean") return new Response(null, { status: 400 });
    increment = body.increment;
  }
  try {
    const response = await fetch("https://abacus.jasoncameron.dev/" +
      (increment ? "hit" : "get") + "/ossgrid/prod_visits", {
      headers: { Accept: "application/json", "User-Agent": "ossgrid/1.0 (+https://www.ossgrid.tech)" },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error();
    const { value } = await response.json();
    if (!Number.isSafeInteger(value) || value < 0) throw new Error();
    return Response.json({ views: value }, { headers });
  } catch {
    return Response.json({ error: "Counter unavailable" }, { status: 503, headers });
  }
}

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const counter = url.pathname === "/api/views" && url.hostname === "www.ossgrid.tech" && url.protocol === "https:";
    if (counter && ["GET", "POST"].includes(request.method)) return views(request, url);
    if (counter && request.method === "HEAD") return new Response(null, { headers: { "Cache-Control": "no-store" } });
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (url.hostname === "ossgrid.tech" || url.protocol !== "https:" || /^\/contributors\/?$/.test(url.pathname)) {
      if (url.hostname === "ossgrid.tech") url.hostname = "www.ossgrid.tech";
      if (/^\/contributors\/?$/.test(url.pathname)) url.pathname = "/community/";
      url.protocol = "https:";
      return Response.redirect(url.href, 308);
    }
    const key = objectKey(url.pathname);
    const file = key || "404.html";
    const cacheKey = new URL("/" + file, url.origin).href;
    const cache = caches.default;
    let response = await cache.match(cacheKey);
    if (!response) {
      const client = new AwsClient({
        accessKeyId: env.S3_KEY, secretAccessKey: env.S3_SECRET,
        service: "s3", region: "us-east-1", retries: 1,
      });
      const origin = "https://" + env.S3_BUCKET + ".s3.us-east-1.amazonaws.com/";
      const upstream = await client.fetch(origin + file.split("/").map(encodeURIComponent).join("/"), { redirect: "manual" });
      if (upstream.status !== 200) return new Response("Origin unavailable", { status: 502 });
      const headers = new Headers({
        "Cache-Control": upstream.headers.get("Cache-Control") || "public,max-age=300",
        "Content-Type": upstream.headers.get("Content-Type") || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Frame-Options": "SAMEORIGIN",
      });
      response = new Response(upstream.body, { headers });
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return new Response(request.method === "HEAD" ? null : response.body, {
      status: key ? 200 : 404, headers: response.headers,
    });
  },
};

export default worker;
