export type Manager = {
  name: string;
  lockfile: string;
  install: string[];
  dev: string;
  runDev: (extra: string[]) => string[];
  get: string;
};
