export const FORWARDED_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

export const INTERRUPTED_CODE = 130;

// Every character cmd.exe reads as more than itself.
export const CMD_SPECIAL = /([()\][%!^"`<>&|;, *?])/g;
