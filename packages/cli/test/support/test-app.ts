import { strict as assert } from "node:assert";
import { createServer } from "node:http";
import { join } from "node:path";
import type { TestContext } from "node:test";

import { type JsonObject, readObject } from "../../esm/json/json.js";
import { keepCredential } from "../../esm/git/git.js";
import { writeState } from "../../esm/state/state.js";
import { type TestMachine, writeFiles } from "./test-machine.ts";

export type Answer = { status: number; body?: unknown; text?: string };

// The connection cut before any answer: what a lost network gives.
export const CUT: Answer = { status: 0 };

export type Call = { path: string; body: JsonObject };

export type TestApp = { address: string; gitUrl: string; calls: Call[] };

// The app, answering each path with its answers in turn, the last one repeated.
export async function testApp(
  context: TestContext,
  answers: Record<string, Answer[] | ((address: string) => Answer[])>,
): Promise<TestApp> {
  const calls: Call[] = [];
  let address = "";
  const server = createServer(async (request, response) => {
    let received = "";
    for await (const chunk of request) received += String(chunk);
    const path = (request.url ?? "").replace("/api/cosmofront", "");
    const turn = calls.filter((call) => call.path === path).length;
    calls.push({ path, body: readObject(JSON.parse(received)) });
    const given = answers[path] ?? [{ status: 500 }];
    const list = typeof given === "function" ? given(address) : given;
    const answer = list[Math.min(turn, list.length - 1)] ?? { status: 500 };
    if (answer === CUT) {
      request.socket.destroy();
      return;
    }
    response.writeHead(answer.status, { "content-type": "application/json", connection: "close" });
    response.end(answer.text ?? JSON.stringify(answer.body ?? {}));
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  context.after(() => server.close());
  const listening = server.address();
  assert.ok(typeof listening === "object" && listening !== null);
  address = `http://127.0.0.1:${String(listening.port)}`;
  return { address, gitUrl: address, calls };
}

export async function signIn({ machine }: TestMachine, { address, gitUrl }: TestApp): Promise<void> {
  const { setHelper } = await keepCredential(machine, gitUrl, "ada", "token-1");
  writeState(machine, address, { gitUrl, login: "ada", account: "account-1", setHelper });
}

const COMMITTER = ["-c", "user.name=Ada", "-c", "user.email=ada@example.test"];

// A site's repository as the platform holds it, in a folder git takes for the app's address: no request leaves.
export function siteRepository(
  { machine, git }: TestMachine,
  { gitUrl }: TestApp,
  name: string,
  files: Record<string, string>,
): string {
  const sites = join(machine.home, "sites");
  const repository = join(sites, `${name}.git`);
  writeFiles(repository, files);
  git(repository, "init", "--quiet", "--initial-branch=main");
  git(repository, "add", ".");
  git(repository, ...COMMITTER, "commit", "--quiet", "-m", "first");
  git(repository, "branch", "draft");
  git(machine.cwd, "config", "--global", `url.${sites}/.insteadOf`, `${gitUrl}/`);
  return repository;
}

export function siteFolder({ machine, git }: TestMachine, { gitUrl }: TestApp, name = "my-site"): void {
  git(machine.cwd, "init", "--quiet");
  git(machine.cwd, "remote", "add", "origin", `${gitUrl}/${name}.git`);
}
