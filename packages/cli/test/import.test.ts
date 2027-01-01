import { strict as assert } from "node:assert";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { importedLines, missingScripts, uncommittedCount, uncommittedNote } from "../esm/import/import.helpers.js";
import { importProject } from "../esm/import/import.js";
import { managerOf } from "../esm/managers/managers.helpers.js";
import { type Answer, signIn, siteRepository, type TestApp, testApp } from "./support/test-app.ts";
import { type TestMachine, testMachine, writeFiles } from "./support/test-machine.ts";

const SCRIPTS = { build: "astro build", lint: "eslint .", typecheck: "astro check" };

const manifest = (changes: Record<string, unknown> = {}): string =>
  JSON.stringify({ name: "old", scripts: SCRIPTS, dependencies: { astro: "7.5.5", react: "19.3.1" }, ...changes });

const created = (app: string): Answer => ({
  status: 201,
  body: { site: { name: "New site", slug: "new-site", editor: `${app}/apps/1` } },
});

// A project of the developer's, committed, with a history and an origin of its own.
function project({ machine, git }: TestMachine, files: Record<string, string>, name = "old-project"): string {
  const root = join(machine.cwd, name);
  writeFiles(root, files);
  git(root, "init", "--quiet", "--initial-branch=main");
  git(root, "config", "user.name", "Ada");
  git(root, "config", "user.email", "ada@example.test");
  git(root, "remote", "add", "origin", "https://github.test/ada/old-project.git");
  git(root, "add", ".");
  git(root, "commit", "--quiet", "-m", "years of work");
  return root;
}

const PROJECT = { "package.json": manifest(), "pnpm-lock.yaml": "", "src/pages/index.astro": "<h1>Old</h1>" };

async function signedInApp(context: Parameters<typeof testApp>[0], computer: TestMachine): Promise<TestApp> {
  const app = await testApp(context, { "/device/sites": (address) => [created(address)] });
  await signIn(computer, app);
  return app;
}

test("the scripts the platform runs are asked of the project", () => {
  assert.deepEqual(missingScripts({ scripts: SCRIPTS }), []);
  assert.deepEqual(missingScripts({ scripts: { build: "vite build", lint: " " } }), ["lint", "typecheck"]);
  assert.deepEqual(missingScripts({ scripts: "build" }), ["build", "lint", "typecheck"]);
  assert.deepEqual(missingScripts({}), ["build", "lint", "typecheck"]);
});

test("what is not committed is counted, and said in the singular or the plural", () => {
  assert.equal(uncommittedCount(""), 0);
  assert.equal(uncommittedCount(" M a.ts\n?? b.ts\n"), 2);
  assert.equal(uncommittedNote(1), "1 file differs from the last commit: only what is committed is brought.");
  assert.equal(uncommittedNote(3), "3 files differ from the last commit: only what is committed is brought.");
});

test("the next steps name the branch, the dev command and what the platform asks", () => {
  const lines = importedLines({ app: "https://a.test", slug: "new-site", manager: managerOf("a", ["bun.lock"]) });
  assert.equal(
    lines[1],
    "new-site holds your project on the branch cosmofront-import, and this folder is now on it. Next:",
  );
  assert.equal(lines[2], "  npx cosmofront dev      (bun run dev, with the draft's settings)");
  assert.match(lines[3] ?? "", /^Then merge cosmofront-import into the draft from the site's Developer settings:/);
  assert.equal(lines[4], "What the platform asks of a project: https://a.test/docs/build-and-runtime#keep");
  assert.match(lines[5] ?? "", /The site's repository is the remote named cosmofront\.$/);
});

test("a project becomes a new site's branch, one commit after its draft, and the folder's files stay", async (context) => {
  const computer = testMachine(context);
  const { machine, git, printed, asked } = computer;
  const app = await signedInApp(context, computer);
  const repository = siteRepository(computer, app, "new-site", { "boilerplate.txt": "", "package-lock.json": "{}" });
  const root = project(computer, PROJECT);
  const tree = git(root, "rev-parse", "HEAD^{tree}");
  writeFiles(root, { "src/pages/index.astro": "<h1>Not committed</h1>", "notes.txt": "mine" });

  await importProject(machine, app.address, "old-project", undefined);

  assert.deepEqual(asked, []);
  assert.deepEqual(app.calls, [
    {
      path: "/device/sites",
      body: { account: "account-1", login: "ada", token: "token-1", name: "old-project", boilerplate: "astro" },
    },
  ]);
  assert.equal(git(repository, "log", "--format=%s", "cosmofront-import"), "Import New site\nfirst\n");
  assert.equal(git(repository, "rev-parse", "cosmofront-import^{tree}"), tree);
  assert.equal(git(repository, "rev-parse", "cosmofront-import^"), git(repository, "rev-parse", "draft"));
  assert.equal(git(repository, "rev-parse", "draft"), git(repository, "rev-parse", "main"));

  assert.equal(git(root, "branch", "--show-current").trim(), "cosmofront-import");
  assert.equal(git(root, "config", "remote.cosmofront.url").trim(), `${app.gitUrl}/new-site.git`);
  assert.equal(git(root, "rev-parse", "--abbrev-ref", "@{upstream}").trim(), "cosmofront/cosmofront-import");
  assert.equal(git(root, "config", "remote.origin.url").trim(), "https://github.test/ada/old-project.git");
  assert.equal(git(root, "log", "--format=%s", "main"), "years of work\n");
  assert.equal(git(root, "status", "--porcelain"), " M src/pages/index.astro\n?? notes.txt\n");

  assert.equal(printed[0], "2 files differ from the last commit: only what is committed is brought.");
  assert.equal(printed[1], 'Created "New site" on Astro. Its repository is named new-site.');
  assert.match(printed.at(-1) ?? "", /^\nnew-site holds your project on the branch cosmofront-import/);
  assert.match(printed.at(-1) ?? "", /\(pnpm dev, with the draft's settings\)/);
});

test("run from the project itself at a terminal, the site's name is asked with the folder's as the proposal", async (context) => {
  const computer = testMachine(context, {}, ["  Shop  "]);
  const app = await signedInApp(context, computer);
  siteRepository(computer, app, "new-site", { "boilerplate.txt": "" });
  const root = project(computer, PROJECT);
  const inside = { ...computer.machine, cwd: root };

  await importProject(inside, app.address, undefined, undefined);
  assert.deepEqual(computer.asked, ["Site name [old-project]: "]);
  assert.equal(app.calls[0]?.body["name"], "Shop");

  const given = testMachine(context, {}, []);
  const other = await signedInApp(context, given);
  siteRepository(given, other, "new-site", { "boilerplate.txt": "" });
  project(given, PROJECT);
  await importProject(given.machine, other.address, "old-project", " Named ");
  assert.deepEqual([given.asked, other.calls[0]?.body["name"]], [[], "Named"]);
});

test("a project the platform could not run is refused before a site is made for it", async (context) => {
  const computer = testMachine(context);
  const { machine, git } = computer;
  const app = await signedInApp(context, computer);
  const refused = (folder: string, message: RegExp) =>
    assert.rejects(importProject(machine, app.address, folder, undefined), message);

  await refused("nowhere", /^Error: nowhere is not a folder of this computer\.$/);
  writeFiles(machine.cwd, { "plain/package.json": manifest() });
  await refused("plain", /plain is not a git repository: run git init there, commit the project, then import it\.$/);
  git(join(machine.cwd, "plain"), "init", "--quiet");
  await refused("plain", /plain holds no commit yet: commit the project, then import it\.$/);

  project(computer, PROJECT, "whole");
  await refused(
    "whole/src",
    /src is a folder of the repository .+whole: a site is a whole repository, import that one\.$/,
  );
  git(join(machine.cwd, "whole"), "branch", "cosmofront-import");
  await refused("whole", /already has a branch named cosmofront-import: rename or delete it, then import again\.$/);
  git(join(machine.cwd, "whole"), "remote", "add", "cosmofront", "https://git.test/one.git");
  await refused("whole", /was imported before: its remote cosmofront is https:\/\/git\.test\/one\.git\./);

  project(computer, { "readme.md": "" }, "bare");
  await refused("bare", /bare has no package\.json at its root, in its last commit\.$/);
  project(computer, { "package.json": "{", "bun.lock": "" }, "broken");
  await refused("broken", /broken has no package\.json at its root, in its last commit\.$/);
  project(computer, { "package.json": manifest({ dependencies: { vue: "3" } }), "bun.lock": "" }, "other");
  await refused("other", /other's package\.json lists no framework Cosmofront runs, or more than one: Next\.js, /);
  project(computer, { "package.json": manifest({ scripts: { build: "astro build" } }), "bun.lock": "" }, "short");
  await refused("short", /short's package\.json has no lint, typecheck script: .+\/docs\/build-and-runtime#keep$/);
  project(computer, { "package.json": manifest() }, "unlocked");
  await refused("unlocked", /unlocked holds no lockfile: the site's packages cannot be installed/);

  const clone = project(computer, PROJECT, "cloned");
  git(clone, "remote", "set-url", "origin", `${app.gitUrl}/cloned.git`);
  await refused("cloned", /cloned is already the clone of a site \(.+\/cloned\.git\): there is nothing to import\.$/);

  assert.deepEqual(app.calls, []);
});

test("when the project cannot reach the new site, the folder is left as it was and the site is named", async (context) => {
  const computer = testMachine(context);
  const { machine, git } = computer;
  const app = await signedInApp(context, computer);
  const repository = siteRepository(computer, app, "new-site", { "boilerplate.txt": "" });
  const root = project(computer, PROJECT);
  rmSync(repository, { recursive: true });

  await assert.rejects(importProject(machine, app.address, "old-project", "New site"), {
    message: `new-site was created, but git could not fetch the site's draft (git said why above). Its repository: ${app.gitUrl}/new-site.git`,
  });
  assert.equal(git(root, "remote").trim(), "origin");
  assert.equal(git(root, "branch", "--format=%(refname:short)").trim(), "main");
  assert.equal(existsSync(join(root, "src", "pages", "index.astro")), true);
});

test("a project whose commits have no author is told so by git's own words, and left as it was", async (context) => {
  const computer = testMachine(context);
  const { machine, git } = computer;
  const app = await signedInApp(context, computer);
  siteRepository(computer, app, "new-site", { "boilerplate.txt": "" });
  const root = project(computer, PROJECT);
  git(root, "config", "--unset", "user.name");
  git(root, "config", "--unset", "user.email");
  git(root, "config", "user.useConfigOnly", "true");

  await assert.rejects(
    importProject(machine, app.address, "old-project", "New site"),
    /^Error: new-site was created, but git could not write the project's commit \(.+\)\. Its repository: /,
  );
  assert.equal(git(root, "remote").trim(), "origin");
});
