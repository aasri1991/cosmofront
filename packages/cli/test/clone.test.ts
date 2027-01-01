import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { clone } from "../esm/clone/clone.js";
import { signIn, siteRepository, testApp } from "./support/test-app.ts";
import { testMachine } from "./support/test-machine.ts";

test("a site is cloned on its draft from a real repository, and its packages installed", async (context) => {
  const computer = testMachine(context);
  const { machine, git, printed, started } = computer;
  const app = await testApp(context, {});
  await signIn(computer, app);
  siteRepository(computer, app, "my-site", { "package-lock.json": "{}" });

  await clone(machine, app.address, "my-site");
  const folder = join(machine.cwd, "my-site");
  assert.equal(git(folder, "branch", "--show-current").trim(), "draft");
  assert.equal(git(folder, "config", "remote.origin.url").trim(), `${app.gitUrl}/my-site.git`);
  assert.equal(existsSync(join(folder, "package-lock.json")), true);
  assert.deepEqual(started.at(-1)?.args, ["ci", "--ignore-scripts"]);
  assert.match(printed.at(-1) ?? "", /^\nmy-site is ready, on its draft\. Next:\n {2}cd my-site\n/);
  assert.match(printed.at(-1) ?? "", /npx cosmofront dev {6}\(npm run dev, with the draft's settings\)/);

  await assert.rejects(clone(machine, app.address, "my-site"), {
    message: "A folder named my-site is already here: run the command from another folder.",
  });
  await assert.rejects(clone(machine, app.address, "no-site"), {
    message: "git could not clone no-site: check that the site is yours, or sign in again with npx cosmofront login.",
  });
  assert.equal(existsSync(join(machine.cwd, "no-site")), false);
});

test("a name that is no site's is refused before anything is asked", async (context) => {
  const { machine } = testMachine(context);
  const app = await testApp(context, {});
  for (const name of [undefined, "../a", "--bare", "My Site"]) {
    await assert.rejects(clone(machine, app.address, name), {
      message: "Name the site to clone as its address shows it: npx cosmofront clone my-site",
    });
  }
  assert.deepEqual(app.calls, []);
});
