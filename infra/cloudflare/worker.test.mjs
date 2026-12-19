import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { objectKey } from "./worker.js";
import keys from "./keys.json" with { type: "json" };

test("every object and clean page URL maps to the export", () => {
  for (const key of keys) {
    assert.equal(objectKey("/" + key), key);
    if (key.endsWith("index.html")) {
      const path = "/" + key.slice(0, -10);
      assert.equal(objectKey(path), key);
      if (path !== "/") assert.equal(objectKey(path.slice(0, -1)), key);
    }
  }
  for (const path of ["/%zz", "/../secret", "/api/views", "/gsoc/not-in-the-directory"]) {
    assert.equal(objectKey(path), null);
  }
});
test("redirects keep query strings and disallow writes", async () => {
  const response = await worker.fetch(new Request("https://ossgrid.tech/contribute?repo=a%2Fb"));
  assert.equal(response.headers.get("location"), "https://www.ossgrid.tech/contribute?repo=a%2Fb");
  assert.equal((await worker.fetch(new Request("https://www.ossgrid.tech/", {method:"POST"}))).status, 405);
});

const endpoint = "https://www.ossgrid.tech/api/views";
function visit(increment, origin = "https://www.ossgrid.tech") {
  return new Request(endpoint, {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ increment }),
  });
}

test("views keep the historical namespace and only increment on an explicit visit", async t => {
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.json({ value: 9764 }));
  for (const request of [new Request(endpoint), visit(false), visit(true)]) {
    const response = await worker.fetch(request);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), { views: 9764 });
  }
  assert.deepEqual(upstream.mock.calls.map(call => call.arguments[0]),
    ["get", "get", "hit"].map(action => "https://abacus.jasoncameron.dev/" + action + "/ossgrid/prod_visits"));
});

test("cross-origin and malformed views cannot change the counter", async t => {
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.error());
  assert.equal((await worker.fetch(visit(true, "https://example.org"))).status, 403);
  assert.equal((await worker.fetch(visit("true"))).status, 400);
  assert.equal((await worker.fetch(new Request(endpoint, { method: "HEAD" }))).status, 200);
  assert.equal(upstream.mock.callCount(), 0);
});

test("counter failures never display a fabricated number or retry a hit", async t => {
  const upstream = t.mock.method(globalThis, "fetch", async () => Response.json({ value: null }));
  const result = await worker.fetch(visit(true));
  assert.equal(result.status, 503);
  assert.equal((await result.json()).views, undefined);
  assert.equal(upstream.mock.callCount(), 1);
});
