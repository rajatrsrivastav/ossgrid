import assert from "node:assert/strict";
import { readdirSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../aws-output/", import.meta.url));
const keys = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(d => d.isFile()).map(d => relative(root, d.parentPath + "/" + d.name)).sort();
assert(keys.length > 1000 && keys.includes("404.html") && keys.includes("index.html"));
assert(!keys.some(key => key.startsWith("api/")));
writeFileSync(new URL("../cloudflare/keys.json", import.meta.url), JSON.stringify(keys));
console.log("Prepared Cloudflare manifest for", keys.length, "objects");
