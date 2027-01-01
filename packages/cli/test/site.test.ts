import { strict as assert } from "node:assert";
import { join } from "node:path";
import { test } from "node:test";

import { isSiteName, siteNameIn } from "../esm/site/site.helpers.js";
import { heldAccount, heldSite, siteOfFolder, siteRoot } from "../esm/site/site.js";
import { signIn, siteFolder, testApp } from "./support/test-app.ts";
import { testMachine, writeFiles } from "./support/test-machine.ts";

test("a site's name is lowercase words joined by single hyphens", () => {
  for (const name of ["a", "my-site", "site-2"]) assert.equal(isSiteName(name), true, name);
  for (const name of [undefined, "", "My-site", "-a", "a-", "a--b", "a/b", "..", "--upload-pack=x", "a\n"]) {
    assert.equal(isSiteName(name), false, JSON.stringify(name));
  }
});

test("the site is read from the end of its repository's address", () => {
  assert.equal(siteNameIn("https://git.test/sites/my-site.git"), "my-site");
  assert.equal(siteNameIn("https://git.test/sites/my-site"), "my-site");
  assert.equal(siteNameIn("https://git.test/sites/My_Site.git"), undefined);
  assert.equal(siteNameIn("https://git.test/"), undefined);
});

test("the folder's site comes from where git pushes it", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {});
  await assert.rejects(siteOfFolder(computer.machine), {
    message: "Run the command from a site's folder, as npx cosmofront clone, create or import made it.",
  });
  await assert.rejects(siteRoot(computer.machine), /^Error: Run the command from a site's folder/);
  siteFolder(computer, app);
  assert.deepEqual(await siteOfFolder(computer.machine), { remote: `${app.gitUrl}/my-site.git`, name: "my-site" });
  computer.git(computer.machine.cwd, "remote", "set-url", "origin", "https://git.test/Other_One.git");
  await assert.rejects(siteOfFolder(computer.machine), {
    message: "https://git.test/Other_One.git is not the address of a site's repository.",
  });
});

test("an imported project keeps its origin: its site is the remote named cosmofront", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {});
  siteFolder(computer, app);
  computer.git(computer.machine.cwd, "remote", "set-url", "origin", "https://github.test/ada/Old_Project.git");
  computer.git(computer.machine.cwd, "remote", "add", "cosmofront", `${app.gitUrl}/new-site.git`);
  assert.deepEqual(await siteOfFolder(computer.machine), { remote: `${app.gitUrl}/new-site.git`, name: "new-site" });
});

test("the site's root is found from any of its folders", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {});
  siteFolder(computer, app);
  writeFiles(computer.machine.cwd, { "src/app/page.tsx": "" });
  const inside = { ...computer.machine, cwd: join(computer.machine.cwd, "src", "app") };
  const run: typeof inside.run = (command, args, options) =>
    computer.machine.run(command, args, { cwd: inside.cwd, ...options });
  assert.equal(await siteRoot({ ...inside, run }), computer.machine.cwd);
});

test("what the app checks is the account, its token and the site, for a clone from that app only", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {});
  await signIn(computer, app);
  const site = { remote: `${app.gitUrl}/my-site.git`, name: "my-site" };
  assert.deepEqual(await heldSite(computer.machine, app.address, site), {
    login: "ada",
    token: "token-1",
    site: "my-site",
  });
  await assert.rejects(
    heldSite(computer.machine, app.address, { ...site, remote: "https://other.test/my-site.git" }),
    /is a clone from .+other\.test\/my-site\.git, not from .+ \(--app\)\.$/,
  );
  assert.deepEqual(await heldAccount(computer.machine, app.address), {
    gitUrl: app.gitUrl,
    account: "account-1",
    login: "ada",
    token: "token-1",
  });
});
