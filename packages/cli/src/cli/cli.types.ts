import type { Machine } from "../machine/machine.types.ts";

export type Arguments = {
  command: string | undefined;
  args: string[];
  extra: string[];
  app: string | undefined;
  type: string | undefined;
  framework: string | undefined;
  name: string | undefined;
  help: boolean;
};

export type Command = (machine: Machine, app: string, given: Arguments) => Promise<number | void>;
