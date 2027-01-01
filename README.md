# Cosmofront packages

The open-source packages of [Cosmofront](https://cosmofront.com), published on npm.

| Package                                     | What it is                                                                                            |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`@cosmofront/platform`](packages/platform) | The Cosmofront services a site's code opts into: pictures, the blog and its comments, emails, consent |
| [`cosmofront`](packages/cli)                | The command line: start or import a site, clone it, run its draft, copy a design of the catalog       |

## Working here

Node 22.18 or later.

```sh
npm install
npm run build
npm test
npm run format
```

Each package builds from `src` to `esm` with `tsc`, and its tests import the built files, so build before testing.

## Changes and releases

Versions and changelogs are kept by [Changesets](https://changesets.dev).

1. A pull request that changes a package carries a changeset: run `npm run changeset`, pick the package, say whether the
   change is a patch, a minor or a major, and write the line users will read in the changelog. A pull request that
   changes no published file (tests, tooling) takes an empty one: `npx changeset --empty`. The checks refuse a changed
   package without one.
2. Once it is merged, the release workflow opens a pull request named "Version Packages", or updates the one already
   open. It holds the new version numbers and the changelogs of everything merged since the last release.
3. Merging that pull request publishes the new versions to npm, tags them and writes their GitHub releases.

Publishing uses npm's trusted publishing: npm accepts a version only from this repository's `release.yml` workflow, no
token is kept anywhere, and each version carries a provenance statement naming the commit it was built from.

A new package's first version is published by hand, then the workflow is named as its trusted publisher on npm: npm
accepts a workflow only for a package that exists.

## Licence

[MIT](LICENSE)
