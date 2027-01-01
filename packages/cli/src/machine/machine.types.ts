export type RunOptions = {
  input?: string;
  cwd?: string;
  inherit?: boolean;
  env?: Record<string, string>;
};

export type RunResult = { code: number; stdout: string; stderr: string };

export type TerminalRun = { settings: Record<string, string>; cwd?: string };

export type Surroundings = {
  cwd: string;
  env: NodeJS.ProcessEnv;
  platform: NodeJS.Platform;
  home: string;
  hostname: string;
  // Someone is there to answer a question: a script gives every value on the command line.
  interactive: boolean;
};

export type Machine = Surroundings & {
  run: (command: string, args: string[], options?: RunOptions) => Promise<RunResult>;
  runInTerminal: (command: string, args: string[], run: TerminalRun) => Promise<number>;
  askLine: (question: string) => Promise<string>;
  openBrowser: (url: string) => void;
  print: (text: string) => void;
  printError: (text: string) => void;
};

export type Start = { command: string; args: string[]; shell: boolean };
