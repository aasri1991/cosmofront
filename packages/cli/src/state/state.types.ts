// The account is kept with its git name: the name alone does not give it back.
export type SignIn = { gitUrl: string; login: string; account: string };

export type KnownSignIn = SignIn & { setHelper: boolean };
