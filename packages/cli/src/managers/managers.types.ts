export type Manager = {
  name: string;
  lockfile: string;
  install: string[];
  dev: string;
  // How it runs a published command without installing it.
  runner: string;
  runDev: (extra: string[]) => string[];
  get: string;
};
