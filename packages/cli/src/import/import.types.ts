import type { Framework } from "../frameworks/frameworks.types.ts";
import type { Manager } from "../managers/managers.types.ts";

export type Project = { root: string; framework: Framework; manager: Manager; uncommitted: number };

export type Imported = { app: string; slug: string; manager: Manager };
