import type { SignIn } from "../state/state.types.ts";

export type SignInRequest = { code: string; secret: string; interval: number; expiresAt: string };

export type Approval = SignIn & { token: string; person: { name: string; email: string } };
