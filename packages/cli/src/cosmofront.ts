#!/usr/bin/env node
import { runCli } from "./cli/cli.ts";
import { thisMachine } from "./machine/machine.ts";

process.exitCode = await runCli(process.argv.slice(2), thisMachine());
