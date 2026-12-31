import { strict as assert } from "node:assert";
import { beforeEach, test, type TestContext } from "node:test";

import {
  deleteAuthorComments,
  deleteComment,
  listComments,
  listReplies,
  postComment,
  updateComment,
} from "../../esm/server/index.js";
import { bodyOf } from "./server.helpers.ts";

interface SentCall {
  address: string;
  method: string | undefined;
  body: Record<string, unknown> | undefined;
}

const comment = {
  id: "m1",
  parentId: null,
  author: { name: "Ada", id: null },
  owner: false,
  replyTo: null,
  html: "<p>Hi</p>",
  text: "Hi",
  markdown: "Hi",
  createdAt: "2026-12-01T00:00:00.000Z",
  editedAt: null,
};
const branch = {
  ...comment,
  id: "m2",
  parentId: "m1",
  replies: [],
  replyCount: 0,
  moreReplies: 0,
};
const REFUSALS = ["closed", "missing", "empty", "tooLong", "forbidden", "rateLimited", "invalid", "unauthorized"];

const WRITES: [string, () => Promise<unknown>][] = [
  ["postComment", () => postComment({ article: "a1", author: { name: "Ada" }, text: "Hi" })],
  ["updateComment", () => updateComment("m1", { editKey: "key" }, "Hi")],
  ["deleteComment", () => deleteComment("m1", { editKey: "key" })],
  ["deleteAuthorComments", () => deleteAuthorComments("reader-1")],
];

beforeEach(() => {
  process.env["COSMOFRONT_BLOG_URL"] = "https://core.example/blog";
  process.env["COSMOFRONT_BLOG_KEY"] = "blog-key";
});

function answerWith(context: TestContext, makeAnswer: () => Response) {
  const calls: SentCall[] = [];
  context.mock.method(globalThis, "fetch", async (address: unknown, init: RequestInit) => {
    calls.push({
      address: String(address),
      method: init.method,
      body: init.body === undefined ? undefined : bodyOf(init),
    });
    return makeAnswer();
  });
  return calls;
}

test("an article's comments are read with the page and order asked", async (context) => {
  const answer = {
    open: true,
    order: "oldest",
    page: 2,
    perPage: 5,
    pages: 2,
    threads: 6,
    total: 7,
    comments: [{ ...comment, replies: [branch], replyCount: 1, moreReplies: 0 }],
  };
  const calls = answerWith(context, () => Response.json(answer));
  assert.deepEqual(await listComments("a1", { page: 2, perPage: 5, order: "oldest" }), answer);
  await listComments("a1");
  assert.deepEqual(
    calls.map((call) => call.address),
    [
      "https://core.example/blog/v1/comments?article=a1&page=2&perPage=5&order=oldest",
      "https://core.example/blog/v1/comments?article=a1",
    ],
  );
});

test("a comment's next replies are read at its encoded id, after the last one shown", async (context) => {
  const answer = { replies: [branch], replyCount: 4, moreReplies: 3 };
  const calls = answerWith(context, () => Response.json(answer));
  assert.deepEqual(await listReplies("m/1", { after: "m9", perPage: 25 }), answer);
  await listReplies("m2");
  assert.deepEqual(
    calls.map((call) => call.address),
    [
      "https://core.example/blog/v1/comments/m%2F1/replies?after=m9&perPage=25",
      "https://core.example/blog/v1/comments/m2/replies",
    ],
  );
});

test("the comments of a missing article and the replies of a missing comment are undefined", async (context) => {
  answerWith(context, () => Response.json({}, { status: 404 }));
  assert.equal(await listComments("missing"), undefined);
  assert.equal(await listReplies("missing"), undefined);
});

test("comments and replies of the wrong shape are refused", async (context) => {
  answerWith(context, () => Response.json({ unexpected: true }));
  await assert.rejects(listComments("misshapen"), { name: "ZodError" });
  await assert.rejects(listReplies("misshapen"), { name: "ZodError" });
});

test("a new comment is posted as given, and comes back with its status", async (context) => {
  const answers = [
    { status: "pending", comment, editKey: "edit-me" },
    { status: "approved", comment },
  ];
  const calls = answerWith(context, () => Response.json(answers.shift(), { status: 201 }));
  const anonymous = {
    article: "a1",
    parent: "m0",
    author: { name: "Ada" },
    text: "Hi",
  };
  assert.deepEqual(await postComment(anonymous), {
    ok: true,
    status: "pending",
    comment,
    editKey: "edit-me",
  });
  const known = {
    article: "a1",
    author: { name: "Ada", id: "reader-1" },
    text: "Hi",
  };
  const approved = await postComment(known);
  assert.deepEqual(approved, { ok: true, status: "approved", comment });
  assert.equal("editKey" in approved, false);
  assert.deepEqual(calls, [
    {
      address: "https://core.example/blog/v1/comments",
      method: "POST",
      body: anonymous,
    },
    {
      address: "https://core.example/blog/v1/comments",
      method: "POST",
      body: known,
    },
  ]);
});

test("a comment is edited at its encoded id, with its proof beside the new text", async (context) => {
  const calls = answerWith(context, () => Response.json({ status: "approved", comment }));
  assert.deepEqual(await updateComment("m/1", { authorId: "reader-1" }, "New"), {
    ok: true,
    status: "approved",
    comment,
  });
  await updateComment("m1", { editKey: "edit-me" }, "New");
  assert.deepEqual(calls, [
    {
      address: "https://core.example/blog/v1/comments/m%2F1",
      method: "PATCH",
      body: { authorId: "reader-1", text: "New" },
    },
    {
      address: "https://core.example/blog/v1/comments/m1",
      method: "PATCH",
      body: { editKey: "edit-me", text: "New" },
    },
  ]);
});

test("a comment is deleted at its encoded id with its proof, and an empty answer is a success", async (context) => {
  const calls = answerWith(context, () => new Response(null, { status: 204 }));
  assert.deepEqual(await deleteComment("m/1", { editKey: "edit-me" }), {
    ok: true,
  });
  assert.deepEqual(calls, [
    {
      address: "https://core.example/blog/v1/comments/m%2F1",
      method: "DELETE",
      body: { editKey: "edit-me" },
    },
  ]);
});

test("a reader's comments are deleted by their encoded id, and counted", async (context) => {
  const calls = answerWith(context, () => Response.json({ deleted: 3 }));
  assert.deepEqual(await deleteAuthorComments("ada&co"), {
    ok: true,
    deleted: 3,
  });
  assert.deepEqual(calls, [
    {
      address: "https://core.example/blog/v1/comments?author=ada%26co",
      method: "DELETE",
      body: undefined,
    },
  ]);
});

test("a success of the wrong shape is a failure", async (context) => {
  answerWith(context, () => Response.json({ status: "spam", comment, deleted: "3" }));
  for (const [name, write] of WRITES.filter(([each]) => each !== "deleteComment")) {
    assert.deepEqual(await write(), { ok: false, reason: "failed" }, name);
  }
});

test("an edit or a deletion the platform refuses says why, without a log", async (context) => {
  const logged = context.mock.method(console, "error", () => {});
  for (const error of REFUSALS) {
    answerWith(context, () => Response.json({ error }, { status: 400 }));
    for (const [name, write] of WRITES.filter(([each]) => each !== "postComment")) {
      assert.deepEqual(await write(), { ok: false, reason: error }, `${name} ${error}`);
    }
  }
  assert.equal(logged.mock.callCount(), 0);
});

test("a refusal this package does not know is a failure, and is logged", async (context) => {
  const logged = context.mock.method(console, "error", () => {});
  answerWith(context, () => Response.json({ error: "brand-new" }, { status: 418 }));
  for (const [name, write] of WRITES) {
    assert.deepEqual(await write(), { ok: false, reason: "failed" }, name);
  }
  assert.equal(logged.mock.callCount(), WRITES.length);
  assert.deepEqual(logged.mock.calls[0]?.arguments, [
    "The comment call failed: the platform answered 418",
    { error: "brand-new" },
  ]);
});

test("a write without the blog's settings is unconfigured, and nothing is called", async (context) => {
  delete process.env["COSMOFRONT_BLOG_URL"];
  delete process.env["COSMOFRONT_BLOG_KEY"];
  const calls = answerWith(context, () => Response.json({}));
  for (const [name, write] of WRITES) {
    assert.deepEqual(await write(), { ok: false, reason: "unconfigured" }, name);
  }
  assert.equal(calls.length, 0);
});

test("a write the platform does not answer in time is a timeout", async (context) => {
  answerWith(context, () => {
    throw new DOMException("The operation timed out", "TimeoutError");
  });
  for (const [name, write] of WRITES) {
    assert.deepEqual(await write(), { ok: false, reason: "timeout" }, name);
  }
});
