import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ESM = join(dirname(fileURLToPath(import.meta.url)), "../esm");

interface Manifest {
  dependencies?: Record<string, string>;
  peerDependencies: Record<string, string>;
  exports: Record<string, string | Record<string, string>>;
}

const manifest: Manifest = JSON.parse(readFileSync(join(ESM, "../package.json"), "utf8"));

const sourceOf = (file: string) => readFileSync(join(ESM, file), "utf8");
const filesUnder = (folder: string) =>
  readdirSync(join(ESM, folder), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".js"))
    .map((entry) => relative(ESM, join(entry.parentPath, entry.name)));
const importsOf = (file: string) =>
  [...sourceOf(file).matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map(([, specifier = ""]) => specifier);

// The built files an entry loads, followed through their relative imports, and the packages they name.
function loadedBy(entry: string) {
  const files = new Set<string>();
  const packages = new Set<string>();
  const walk = (file: string) => {
    if (files.has(file)) {
      return;
    }
    files.add(file);
    for (const specifier of importsOf(file)) {
      if (specifier.startsWith(".")) {
        walk(relative(ESM, join(ESM, dirname(file), specifier)));
      } else {
        packages.add(specifier);
      }
    }
  };
  walk(entry);
  return { files: [...files], packages: [...packages] };
}

const isClient = (file: string) => /^["']use client["'];/.test(sourceOf(file));

test("the entry that runs anywhere loads nothing of the server's, no package and no setting", () => {
  const { files, packages } = loadedBy("index.js");
  assert.ok(files.length > 5);
  assert.deepEqual(
    files.filter((file) => file.startsWith("server/") || file.startsWith("react/")),
    [],
  );
  assert.deepEqual(packages, []);
  for (const file of files) {
    assert.doesNotMatch(sourceOf(file), /process\.env|node:/, file);
  }
});

test("a browser part of the components never loads the server's code", () => {
  const clients = filesUnder("react").filter(isClient);
  assert.ok(clients.length > 10);
  for (const client of clients) {
    const { files } = loadedBy(client);
    assert.deepEqual(
      files.filter((file) => file.startsWith("server/")),
      [],
      client,
    );
  }
});

test("the components take one thing from the server's code: the settings, for the analytics script", () => {
  const reached = filesUnder("react").flatMap((file) =>
    importsOf(file)
      .filter((specifier) => specifier.startsWith("."))
      .map((specifier) => relative(ESM, join(ESM, dirname(file), specifier)))
      .filter((target) => target.startsWith("server/"))
      .map((target) => `${file} -> ${target}`),
  );
  assert.deepEqual(reached, ["react/analytics/analytics.js -> server/settings/settings.js"]);
});

test("the server's code never loads a component", () => {
  const { files, packages } = loadedBy("server/index.js");
  assert.deepEqual(
    files.filter((file) => file.startsWith("react/")),
    [],
  );
  assert.deepEqual(packages.sort(), ["node:async_hooks", "zod"]);
});

test("the package needs nothing but its peers", () => {
  assert.equal(manifest.dependencies, undefined);
  assert.deepEqual(Object.keys(manifest.peerDependencies).sort(), ["react", "zod"]);
  const named = new Set(["index.js", "server/index.js", "react/index.js"].flatMap((entry) => loadedBy(entry).packages));
  assert.deepEqual([...named].sort(), ["node:async_hooks", "react", "react/jsx-runtime", "zod"]);
});

test("every entry the manifest names is built, and a browser is refused the server's", () => {
  for (const [name, entry] of Object.entries(manifest.exports)) {
    if (typeof entry === "string" || name.includes("*")) {
      continue;
    }
    for (const [condition, file] of Object.entries(entry)) {
      assert.doesNotThrow(() => readFileSync(join(ESM, "..", file)), `${name} (${condition})`);
    }
  }
  const server = manifest.exports["./server"];
  assert.ok(typeof server === "object");
  const conditions = Object.keys(server);
  assert.equal(server["browser"], "./esm/server/browser.js");
  assert.ok(conditions.indexOf("worker") < conditions.indexOf("browser"));
  assert.doesNotMatch(sourceOf("server/browser.js"), /export (?!\{\})/);
  assert.match(sourceOf("server/browser.js"), /^throw new Error/m);
});

// Cosmofront's build writes a site's published redirects into this file of the installed package: its path and its
// empty list must not move alone.
test("the shipped redirects are an empty list at `esm/redirects/shipped.js`", () => {
  assert.match(sourceOf("redirects/shipped.js"), /export const SHIPPED = \[\];/);
});
