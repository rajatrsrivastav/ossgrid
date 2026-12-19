import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import worker, { objectKey, VisitCounter } from "./worker.js";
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

test("SQLite restores the previous total just once and does not increment reads", async t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const ctx = { storage: { sql: { exec(query) {
    if (query.startsWith("CREATE") || query.startsWith("INSERT")) return db.exec(query);
    return { one: () => db.prepare(query).get() };
  } } } };
  let counter = new VisitCounter(ctx);
  const env = { VIEWS: {
    idFromName: name => name,
    get(name) {
      assert.equal(name, "ossgrid-prod-visits");
      return { fetch: (url, options) => counter.fetch(new Request(url, options)) };
    },
  } };
  const read = async request => {
    const response = await worker.fetch(request, env);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    return (await response.json()).views;
  };
  assert.equal(await read(new Request(endpoint)), 9764);
  assert.equal(await read(visit(true)), 9765);
  counter = new VisitCounter(ctx);
  assert.equal(await read(visit(false)), 9765);
  await Promise.all(Array.from({ length: 10 }, () => read(visit(true))));
  assert.equal(await read(new Request(endpoint)), 9775);
});

test("foreign or malformed visits never access storage", async () => {
  assert.equal((await worker.fetch(visit(true, "https://example.org"))).status, 403);
  assert.equal((await worker.fetch(visit("true"))).status, 400);
  assert.equal((await worker.fetch(new Request(endpoint, { method: "HEAD" }))).status, 200);
});

test("counter failures do not display a fabricated total", async () => {
  const result = await worker.fetch(visit(true), {});
  assert.equal(result.status, 503);
  assert.equal((await result.json()).views, undefined);
});
