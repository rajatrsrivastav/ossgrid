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
