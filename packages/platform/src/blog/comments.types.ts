// Why the platform refused a comment. Codes, never wording: the site says each one in its own words and languages.
export type CommentFailure =
  | "closed"
  | "missing"
  | "empty"
  | "tooLong"
  | "forbidden"
  | "rateLimited"
  | "invalid"
  | "unauthorized"
  | "unconfigured"
  | "timeout"
  | "network"
  | "failed";
