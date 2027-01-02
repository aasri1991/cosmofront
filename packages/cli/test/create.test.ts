import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { create } from "../esm/create/create.js";
import { readNewSite } from "../esm/site/new-site.helpers.js";
import { type Answer, signIn, siteRepository, testApp } from "./support/test-app.ts";
import { testMachine } from "./support/test-machine.ts";

const APP = "https://a.test";

const created = (slug: string, name = "My site"): Answer => ({
  status: 201,
  body: { site: { name, slug, editor: `${APP}/apps/1` } },
});

test("a new site is read whole, and a refusal is said by its code", () => {
  const site = { name: "My site", slug: "my-site", editor: `${APP}/apps/1` };
  assert.deepEqual(readNewSite(APP, { status: 201, answer: { site } }), site);
  const refusal = (status: number, answer: Record<string, unknown>, message: RegExp) =>
    assert.throws(() => readNewSite(APP, { status, answer }), message);
  refusal(400, {}, /^Error: The app refused this name: choose a shorter one, or another one\.$/);
  refusal(404, {}, /^Error: This computer's token was removed: sign in again with npx cosmofront login\.$/);
  refusal(409, {}, /^Error: This account holds as many sites without a plan as it may keep\./);
  refusal(429, {}, /^Error: Too many sites created in a short time/);
  refusal(503, {}, /^Error: Developer access is not open on this app for now\.$/);
  refusal(500, {}, /^Error: https:\/\/a\.test did not create the site \(500\)\. Try again in a moment\.$/);
  refusal(201, {}, /did not create the site \(201\)/);
  refusal(201, { site: { ...site, slug: "../elsewhere" } }, /did not create the site \(201\)/);
  refusal(201, { site: { ...site, slug: "--upload-pack=x" } }, /did not create the site \(201\)/);
});

test("named on the command line, a site is created on its framework and cloned, with no question", async (context) => {
  const computer = testMachine(context);
  const { machine, printed, asked, started, git } = computer;
  const app = await testApp(context, { "/device/sites": [created("my-site")] });
  await signIn(computer, app);
  siteRepository(computer, app, "my-site", { "pnpm-lock.yaml": "" });

  await create(machine, app.address, " My site ", "Astro");
  assert.deepEqual(app.calls, [
    {
      path: "/device/sites",
      body: { account: "account-1", login: "ada", token: "token-1", name: "My site", boilerplate: "astro" },
    },
  ]);
  assert.deepEqual(asked, []);
  assert.deepEqual(printed.slice(0, 2), [
    'Created "My site" on Astro. Its repository is named my-site.',
    `Its editor: ${APP}/apps/1`,
  ]);
  assert.equal(git(join(machine.cwd, "my-site"), "branch", "--show-current").trim(), "draft");
  assert.deepEqual(started.at(-1)?.args, ["install", "--frozen-lockfile", "--ignore-scripts"]);
  assert.match(printed.at(-1) ?? "", /^\nmy-site is ready, on its draft\. Next:\n {2}cd my-site\n/);
});

test("at a terminal, the name and the framework that are not given are asked", async (context) => {
  const computer = testMachine(context, {}, ["", "Prompt check", "nope", "2"]);
  const app = await testApp(context, { "/device/sites": [created("prompt-check", "Prompt check")] });
  await signIn(computer, app);
  siteRepository(computer, app, "prompt-check", { "bun.lock": "" });

  await create(computer.machine, app.address, undefined, undefined);
  assert.deepEqual(computer.asked, ["Site name: ", "Site name: ", "Number [1]: ", "Number [1]: "]);
  assert.equal(computer.printed[0], "Framework:\n  1. Next.js\n  2. TanStack Start\n  3. Astro");
  assert.deepEqual([app.calls[0]?.body["name"], app.calls[0]?.body["boilerplate"]], ["Prompt check", "tanstack-start"]);
  assert.equal(existsSync(join(computer.machine.cwd, "prompt-check", "bun.lock")), true);
});

test("without a terminal, what is not given is said with an example, before anything is asked of the app", async (context) => {
  const computer = testMachine(context);
  const app = await testApp(context, {});
  await signIn(computer, app);
  const example = 'npx cosmofront create "My site" --framework next';
  await assert.rejects(create(computer.machine, app.address, undefined, "next"), {
    message: `Name the site: ${example}`,
  });
  await assert.rejects(create(computer.machine, app.address, "  ", "next"), { message: `Name the site: ${example}` });
  await assert.rejects(create(computer.machine, app.address, "My site", undefined), {
    message: `Name the framework (next, tanstack-start, astro): ${example}`,
  });
  await assert.rejects(create(computer.machine, app.address, "My site", "vue"), {
    message: "vue is not a framework a site starts with: next, tanstack-start, astro.",
  });
  assert.deepEqual(app.calls, []);
});

test("a site the app refuses is not cloned, and a folder of its name is kept", async (context) => {
  const refused = testMachine(context);
  const full = await testApp(context, { "/device/sites": [{ status: 409 }] });
  await signIn(refused, full);
  await assert.rejects(create(refused.machine, full.address, "My site", "next"), /as many sites without a plan/);
  assert.equal(existsSync(join(refused.machine.cwd, "my-site")), false);

  const taken = testMachine(context);
  const app = await testApp(context, { "/device/sites": [created("my-site")] });
  await signIn(taken, app);
  taken.git(taken.machine.cwd, "init", "--quiet", "my-site");
  await assert.rejects(create(taken.machine, app.address, "My site", "next"), {
    message: "A folder named my-site is already here: run npx cosmofront clone my-site from another folder.",
  });
});
