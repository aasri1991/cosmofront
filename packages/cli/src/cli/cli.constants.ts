import { FRAMEWORK_IDS } from "../frameworks/frameworks.helpers.ts";
import { APP_VARIABLE } from "../settings/settings.constants.ts";
import { TYPED } from "../settings/settings.ts";
import { DEFAULT_APP } from "../settings/settings.ts";

export const USAGE = `Usage: ${TYPED} <command> [--app <address>] [-- <arguments of the dev script>]

  login           approve this computer in your browser
  create [<name>] [--framework <framework>]
                  start a new site and clone it; it asks what is not given (${FRAMEWORK_IDS})
  import [<folder>] [--name <name>]
                  start a new site from a project of yours, on a branch to merge into its draft
  clone <site>    clone a site of yours and install its packages
  dev             run the site of this folder with its draft's settings
  logout          revoke this computer's token
  catalog search [--type <type>] [<words>…]
                  search the catalog of designs by type, words, or both
  catalog add <id> <folder>
                  copy a design into a folder of this site, such as src/components/home-hero

--app, or ${APP_VARIABLE}, is the app's address (${DEFAULT_APP} by default).`;
