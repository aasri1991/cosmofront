import type { RedirectFound, RedirectLine } from "../../esm/redirects/redirect-match.js";

interface RedirectCase {
  lines: RedirectLine[];
  path: string;
  exact: RedirectFound | null;
  pattern: RedirectFound | null;
  redirect: RedirectFound | null;
}

// What the matching answered when these cases were written: a change in any of them is a change sites would see.
export const REDIRECT_CASES: RedirectCase[] = [
  {
    lines: [
      {
        from: "/a",
        to: "/b",
        status: 301,
      },
    ],
    path: "/a",
    exact: {
      line: {
        from: "/a",
        to: "/b",
        status: 301,
      },
      to: "/b",
    },
    pattern: null,
    redirect: {
      line: {
        from: "/a",
        to: "/b",
        status: 301,
      },
      to: "/b",
    },
  },
  {
    lines: [
      {
        from: "/a",
        to: "/b",
        status: 301,
      },
    ],
    path: "/a/",
    exact: {
      line: {
        from: "/a",
        to: "/b",
        status: 301,
      },
      to: "/b",
    },
    pattern: null,
    redirect: {
      line: {
        from: "/a",
        to: "/b",
        status: 301,
      },
      to: "/b",
    },
  },
  {
    lines: [
      {
        from: "/a",
        to: "/b",
        status: 301,
      },
    ],
    path: "/a//",
    exact: {
      line: {
        from: "/a",
        to: "/b",
        status: 301,
      },
      to: "/b",
    },
    pattern: null,
    redirect: {
      line: {
        from: "/a",
        to: "/b",
        status: 301,
      },
      to: "/b",
    },
  },
  {
    lines: [
      {
        from: "/a",
        to: "/b",
        status: 301,
      },
    ],
    path: "/A",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/a",
        to: "/b",
        status: 301,
      },
    ],
    path: "/a/c",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/a",
        to: "/b",
        status: 301,
      },
    ],
    path: "/",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
    ],
    path: "/blog",
    exact: null,
    pattern: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal",
    },
    redirect: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal",
    },
  },
  {
    lines: [
      {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
    ],
    path: "/blog/",
    exact: null,
    pattern: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal",
    },
    redirect: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal",
    },
  },
  {
    lines: [
      {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
    ],
    path: "/blog/a",
    exact: null,
    pattern: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal/a",
    },
    redirect: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal/a",
    },
  },
  {
    lines: [
      {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
    ],
    path: "/blog/a/b/c",
    exact: null,
    pattern: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal/a/b/c",
    },
    redirect: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal/a/b/c",
    },
  },
  {
    lines: [
      {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
    ],
    path: "/blogs",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
    ],
    path: "/blog/a%20b",
    exact: null,
    pattern: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal/a%20b",
    },
    redirect: {
      line: {
        from: "/blog/*",
        to: "/journal/:1",
        status: 301,
      },
      to: "/journal/a%20b",
    },
  },
  {
    lines: [
      {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
    ],
    path: "/en/news",
    exact: null,
    pattern: {
      line: {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
      to: "/en/press",
    },
    redirect: {
      line: {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
      to: "/en/press",
    },
  },
  {
    lines: [
      {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
    ],
    path: "/en/news/a",
    exact: null,
    pattern: {
      line: {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
      to: "/en/press/a",
    },
    redirect: {
      line: {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
      to: "/en/press/a",
    },
  },
  {
    lines: [
      {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
    ],
    path: "/en/news/a/b",
    exact: null,
    pattern: {
      line: {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
      to: "/en/press/a/b",
    },
    redirect: {
      line: {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
      to: "/en/press/a/b",
    },
  },
  {
    lines: [
      {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
    ],
    path: "/en",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/*/news/*",
        to: "/:1/press/:2",
        status: 301,
      },
    ],
    path: "/en/x/news",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/*/old",
        to: "/:1/new",
        status: 301,
      },
    ],
    path: "/en/old",
    exact: null,
    pattern: {
      line: {
        from: "/*/old",
        to: "/:1/new",
        status: 301,
      },
      to: "/en/new",
    },
    redirect: {
      line: {
        from: "/*/old",
        to: "/:1/new",
        status: 301,
      },
      to: "/en/new",
    },
  },
  {
    lines: [
      {
        from: "/*/old",
        to: "/:1/new",
        status: 301,
      },
    ],
    path: "/en/old/x",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/*/old",
        to: "/:1/new",
        status: 301,
      },
    ],
    path: "/old",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
    ],
    path: "/x",
    exact: null,
    pattern: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home/x",
    },
    redirect: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home/x",
    },
  },
  {
    lines: [
      {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
    ],
    path: "/x/y",
    exact: null,
    pattern: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home/x/y",
    },
    redirect: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home/x/y",
    },
  },
  {
    lines: [
      {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
    ],
    path: "/home/x",
    exact: null,
    pattern: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home/home/x",
    },
    redirect: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home/home/x",
    },
  },
  {
    lines: [
      {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
    ],
    path: "/",
    exact: null,
    pattern: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home",
    },
    redirect: {
      line: {
        from: "/*",
        to: "/home/:1",
        status: 302,
      },
      to: "/home",
    },
  },
  {
    lines: [
      {
        from: "/docs/*",
        to: "/a/:1",
        status: 301,
      },
      {
        from: "/docs/api/*",
        to: "/b/:1",
        status: 301,
      },
      {
        from: "/*/api/*",
        to: "/c/:1/:2",
        status: 301,
      },
    ],
    path: "/docs/api/x",
    exact: null,
    pattern: {
      line: {
        from: "/docs/api/*",
        to: "/b/:1",
        status: 301,
      },
      to: "/b/x",
    },
    redirect: {
      line: {
        from: "/docs/api/*",
        to: "/b/:1",
        status: 301,
      },
      to: "/b/x",
    },
  },
  {
    lines: [
      {
        from: "/docs/*",
        to: "/a/:1",
        status: 301,
      },
      {
        from: "/docs/api/*",
        to: "/b/:1",
        status: 301,
      },
      {
        from: "/*/api/*",
        to: "/c/:1/:2",
        status: 301,
      },
    ],
    path: "/docs/x",
    exact: null,
    pattern: {
      line: {
        from: "/docs/*",
        to: "/a/:1",
        status: 301,
      },
      to: "/a/x",
    },
    redirect: {
      line: {
        from: "/docs/*",
        to: "/a/:1",
        status: 301,
      },
      to: "/a/x",
    },
  },
  {
    lines: [
      {
        from: "/docs/*",
        to: "/a/:1",
        status: 301,
      },
      {
        from: "/docs/api/*",
        to: "/b/:1",
        status: 301,
      },
      {
        from: "/*/api/*",
        to: "/c/:1/:2",
        status: 301,
      },
    ],
    path: "/en/api/x",
    exact: null,
    pattern: {
      line: {
        from: "/*/api/*",
        to: "/c/:1/:2",
        status: 301,
      },
      to: "/c/en/x",
    },
    redirect: {
      line: {
        from: "/*/api/*",
        to: "/c/:1/:2",
        status: 301,
      },
      to: "/c/en/x",
    },
  },
  {
    lines: [
      {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      {
        from: "/x/*",
        to: "/z/:1",
        status: 301,
      },
    ],
    path: "/x/a/b",
    exact: null,
    pattern: {
      line: {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      to: "/y/b/a",
    },
    redirect: {
      line: {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      to: "/y/b/a",
    },
  },
  {
    lines: [
      {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      {
        from: "/x/*",
        to: "/z/:1",
        status: 301,
      },
    ],
    path: "/x/a/b/c",
    exact: null,
    pattern: {
      line: {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      to: "/y/b/c/a",
    },
    redirect: {
      line: {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      to: "/y/b/c/a",
    },
  },
  {
    lines: [
      {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      {
        from: "/x/*",
        to: "/z/:1",
        status: 301,
      },
    ],
    path: "/x/a",
    exact: null,
    pattern: {
      line: {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      to: "/y/a",
    },
    redirect: {
      line: {
        from: "/x/*/*",
        to: "/y/:2/:1",
        status: 301,
      },
      to: "/y/a",
    },
  },
  {
    lines: [
      {
        from: "/t/*",
        to: "/t/:1",
        status: 301,
      },
    ],
    path: "/t/a",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/self",
        to: "/self",
        status: 301,
      },
    ],
    path: "/self",
    exact: null,
    pattern: null,
    redirect: null,
  },
  {
    lines: [
      {
        from: "/p/*",
        to: "/q/:3",
        status: 301,
      },
    ],
    path: "/p/a",
    exact: null,
    pattern: {
      line: {
        from: "/p/*",
        to: "/q/:3",
        status: 301,
      },
      to: "/q",
    },
    redirect: {
      line: {
        from: "/p/*",
        to: "/q/:3",
        status: 301,
      },
      to: "/q",
    },
  },
  {
    lines: [
      {
        from: "/caf%C3%A9",
        to: "/c",
        status: 301,
      },
      {
        from: "/docs/*/x",
        to: "/n/:1",
        status: 301,
      },
      {
        from: "/docs/*",
        to: "/w/:1",
        status: 301,
      },
    ],
    path: "/caf%c3%a9",
    exact: {
      line: {
        from: "/caf%C3%A9",
        to: "/c",
        status: 301,
      },
      to: "/c",
    },
    pattern: null,
    redirect: {
      line: {
        from: "/caf%C3%A9",
        to: "/c",
        status: 301,
      },
      to: "/c",
    },
  },
  {
    lines: [
      {
        from: "/caf%C3%A9",
        to: "/c",
        status: 301,
      },
      {
        from: "/docs/*/x",
        to: "/n/:1",
        status: 301,
      },
      {
        from: "/docs/*",
        to: "/w/:1",
        status: 301,
      },
    ],
    path: "/docs/a/x",
    exact: null,
    pattern: {
      line: {
        from: "/docs/*/x",
        to: "/n/:1",
        status: 301,
      },
      to: "/n/a",
    },
    redirect: {
      line: {
        from: "/docs/*/x",
        to: "/n/:1",
        status: 301,
      },
      to: "/n/a",
    },
  },
  {
    lines: [
      {
        from: "/caf%C3%A9",
        to: "/c",
        status: 301,
      },
      {
        from: "/docs/*/x",
        to: "/n/:1",
        status: 301,
      },
      {
        from: "/docs/*",
        to: "/w/:1",
        status: 301,
      },
    ],
    path: "/a%2Db",
    exact: null,
    pattern: null,
    redirect: null,
  },
];
