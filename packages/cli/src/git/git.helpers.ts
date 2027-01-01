// git keeps a credential per host: a path in the address would match none of the requests it makes without one.
export const hostOf = (gitUrl: string): string => new URL(gitUrl).origin;

export const sameHost = (one: string, other: string): boolean => hostOf(one) === hostOf(other);

export const helperSetting = (gitUrl: string): string => `credential.${hostOf(gitUrl)}.helper`;

export function credentialLines(gitUrl: string, login: string, password?: string): string {
  const { protocol, host } = new URL(gitUrl);
  return [
    `protocol=${protocol.replace(/:$/, "")}`,
    `host=${host}`,
    `username=${login}`,
    ...(password === undefined ? [] : [`password=${password}`]),
    "",
    "",
  ].join("\n");
}

export function passwordIn(output: string): string | undefined {
  const line = output.split("\n").find((entry) => entry.startsWith("password="));
  return line?.slice("password=".length) || undefined;
}
