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

const worker = {
  async fetch(request, env, ctx) {
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const url = new URL(request.url);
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
