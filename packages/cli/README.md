# cosmofront

The command line of [Cosmofront](https://cosmofront.com): approve this computer for your account, start a site or bring
a project of yours, and work on its code. It needs git and Node.js 20 or later, and runs with the package manager you
already have:

```sh
npx cosmofront create       # npm
pnpm dlx cosmofront create  # pnpm
bunx cosmofront create      # bun
```

| Command             | What it does                                                                           |
| ------------------- | -------------------------------------------------------------------------------------- |
| `login`             | Opens your browser to approve this computer; git keeps the token it receives.          |
| `create [<name>]`   | Starts a new site on the framework you choose, then clones it.                         |
| `import [<folder>]` | Starts a new site from a project of yours, pushed as a branch to merge into its draft. |
| `clone <site>`      | Clones a site of yours on its `draft` branch and installs its packages.                |
| `dev`               | Runs the site of the current folder with its own dev script and its draft's settings.  |
| `logout`            | Revokes this computer's token and forgets it.                                          |
| `catalog`           | Searches Cosmofront's catalog of ready-made designs and copies one into the site.      |

`create`, `import`, `clone`, `dev` and `catalog` sign in first when needed.

## Create

`create` asks the site's name and its framework: Next.js, TanStack Start or Astro. Both can be given on the command
line, which a script must do:

```sh
npx cosmofront create "My site" --framework astro   # next, tanstack-start or astro
```

The site starts from that framework's boilerplate, without a request to the assistant, and counts among the sites your
account keeps without a plan. Its folder takes the name of its repository, which the command prints with the address
of its editor.

## Import

`import` brings a project you already have, written with one of the three frameworks. Run it from the project's folder,
or name the folder:

```sh
npx cosmofront import                           # asks the site's name, the folder's by default
npx cosmofront import ../old-site --name "Shop"
```

It reads the project's last commit, and refuses before anything is created when the project is not a git repository,
lists none of the three frameworks in its `package.json`, lacks a `build`, `lint` or `typecheck` script, or holds no
lockfile of pnpm, npm or bun. Then it starts a new site on the project's framework and pushes the project to the
site's repository as the branch `cosmofront-import`, one commit after the site's draft, so the platform can merge it.

Nothing of the folder's files changes: the project gains a remote named `cosmofront` and is switched to that branch,
and its other branches and remotes stay as they were. What is not committed is not brought. Merge the branch into the
draft from the site's Developer settings: the merge runs the project's `lint` and `typecheck` and says what it refuses.
[What the platform asks of a project](https://cosmofront.com/docs/build-and-runtime#keep) is a short list.

## Clone

`clone` installs the packages with the site's own package manager, the one its lockfile names: pnpm
(`pnpm-lock.yaml`), npm (`package-lock.json`) or bun (`bun.lock`), never running a package's scripts. When that
manager is not on the computer, it says so and how to get it; it never installs with another one.

Then create a branch, push it, and merge it into the draft from the site's Developer settings. Publishing stays in the
editor.

## Dev

`dev` asks the app for the draft's settings (the keys the owner set for the draft, and the addresses and keys of the
platform's blog, email, pictures and documents) and hands them to the site's own `dev` script, never to a file. The
script runs from the site's root, whichever of its folders the command is typed in. The blog and email keys expire
after a few hours; run the command again for new ones. What follows `--` goes to the dev script:
`npx cosmofront dev -- --port 3000`.

## Catalog

`catalog` is for your own coding agent, run from the site's folder: the catalog Cosmofront's assistant copies from
(page sections such as a hero or pricing, primitives such as a button).

```sh
npx cosmofront catalog search --type hero bold opener with no picture
npx cosmofront catalog add hero-06 src/components/home-hero
```

`catalog search` prints the closest designs, one line each with its id, its short name when it has one, and what it
shows; a type alone lists all of its designs, words alone search every type, and when nothing is close it says so and
names the nearest type.

`catalog add` writes the design's files into that folder, named after it, and says what the main file exports and which
of the site's own primitives (`src/ui/`) it imports. It refuses a folder that already holds files, and a design that
needs a package the site does not have: add the package with the site's package manager first. Then adapt the copy: its
words into `src/words/`, its links to the site's pages.

## Another address

The command talks to `https://cosmofront.com`. `--app <address>`, or the `COSMOFRONT_APP` variable, names another one;
the option wins over the variable.

- Source: [github.com/aasri1991/cosmofront](https://github.com/aasri1991/cosmofront/tree/main/packages/cli)
- Issues: [github.com/aasri1991/cosmofront/issues](https://github.com/aasri1991/cosmofront/issues)

MIT.
