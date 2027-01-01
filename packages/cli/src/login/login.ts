import { setTimeout as sleep } from "node:timers/promises";

import { ask } from "../api/api.ts";
import { sameHost } from "../git/git.helpers.ts";
import { keepCredential } from "../git/git.ts";
import { readText } from "../json/json.ts";
import type { Machine } from "../machine/machine.types.ts";
import { readState, writeState } from "../state/state.ts";
import type { SignIn } from "../state/state.types.ts";
import { ENDINGS, EXPIRED_REQUEST, UNKNOWN_REQUEST } from "./login.constants.ts";
import { computerName, readApproval, readRequest } from "./login.helpers.ts";
import type { Approval, SignInRequest } from "./login.types.ts";

async function waitForApproval(app: string, { code, secret, interval, expiresAt }: SignInRequest): Promise<Approval> {
  let pause = interval * 1000;
  const end = Date.parse(expiresAt) + interval * 1000;
  while (Date.now() < end) {
    await sleep(pause);
    const { status, answer } = await ask(app, "/device/requests/poll", { code, secret });
    if (status === 429) {
      pause += 1000;
      continue;
    }
    if (status === 404) throw new Error(UNKNOWN_REQUEST);
    const state = readText(answer["state"]);
    const approval = state === "approved" ? readApproval(answer) : undefined;
    if (status !== 200 || (state === "approved" && approval === undefined)) {
      throw new Error(`${app} refused the request (${String(status)}). Run the command again.`);
    }
    if (approval !== undefined) return approval;
    if (state === "pending") continue;
    throw new Error(ENDINGS.get(state ?? "unknown") ?? UNKNOWN_REQUEST);
  }
  throw new Error(EXPIRED_REQUEST);
}

export async function login(machine: Machine, app: string): Promise<SignIn> {
  const computer = computerName(machine.hostname);
  const { status, answer } = await ask(app, "/device/requests", { computer });
  const request = readRequest(answer);
  if (status !== 201 || request === undefined) {
    throw new Error(`${app} could not start a sign-in (${String(status)}). Try again in a moment.`);
  }
  const page = `${app}/device?code=${encodeURIComponent(request.code)}`;
  machine.print(`Code: ${request.code}`);
  machine.print(`Approve "${computer}" in your browser, signed in to your Cosmofront account:`);
  machine.print(`  ${page}`);
  machine.print("Waiting for the approval…");
  machine.openBrowser(page);
  const { gitUrl, login: name, token, account, person } = await waitForApproval(app, request);
  const before = readState(machine, app);
  const { place, setHelper } = await keepCredential(machine, gitUrl, name, token);
  // A helper this command set at an earlier sign-in is found in place at this one: it is still this command's to unset.
  const ownHelper = setHelper || (before?.setHelper === true && sameHost(before.gitUrl, gitUrl));
  writeState(machine, app, { gitUrl, login: name, account, setHelper: ownHelper });
  machine.print(`Signed in as ${person.name} <${person.email}>. ${place}.`);
  return { gitUrl, login: name, account };
}
