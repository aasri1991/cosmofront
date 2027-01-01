// The branch that holds the project in the site's repository, one commit after the draft.
export const IMPORT_BRANCH = "cosmofront-import";

// The scripts the platform runs: build at each publication, lint and typecheck at each merge.
export const REQUIRED_SCRIPTS = ["build", "lint", "typecheck"] as const;
