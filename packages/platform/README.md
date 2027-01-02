# @cosmofront/platform

The services Cosmofront runs for a site, for the site's own code to opt into. Nothing here shapes a page: every
component is unstyled and takes its words from the site.

| Import                                | What it holds                                                                                                                                     | Where it runs                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `@cosmofront/platform`                | Types, `LOCALES`, the consent `PURPOSES`, the blog's link and category helpers, the upload key checks.                                            | Anywhere, a browser included. |
| `@cosmofront/platform/server`         | Blog reads, comments and feed, kept pages, redirects, `uploadAddress`, `sendMail`, `sendAuthMail`, `subscribe`, `signVisitor`, `analyticsScript`. | The site's server only.       |
| `@cosmofront/platform/react`          | `Picture`, `Blog.*`, `Comments.*`, `Embed.*`, `Consent.*`, `Analytics`.                                                                           | React, rendered on a server.  |
| `@cosmofront/platform/words/<locale>` | Optional default words (`consent`, `embed`, `comments`) in each of the 28 `LOCALES`.                                                              | Anywhere.                     |

```sh
npm install @cosmofront/platform zod
```

The rule between the entries: what runs anywhere reads none of the site's settings, and everything that reads them,
the site's keys included, is in `/server`. A browser bundle that imports `/server` gets a file that exports nothing,
so its build stops on the import. A type is exported with the code it describes: the data a page shows (`BlogArticle`,
`MailStyle`, `Words`…) from the first entry, a call's options and answers (`MailResult`, `CommentResult`…) from
`/server`.

`/react` is plain React 19, no framework's library: its browser parts carry `"use client"`, and every part renders on
a server and in a browser alike, except `Analytics`, which reads the site's settings as it renders: it is for a
framework whose components render on the server alone. Where they render in the browser too, server code reads
`analyticsScript()` from `/server` and hands its attributes to the page's head. Another view library gets an entry of its own
beside it, and its library as an optional peer. The package has no dependency of its own: `zod` is a peer, `react` an
optional one.

The settings are read from the environment the platform gives each stage of a site (`COSMOFRONT_*`, `SITE_URL`,
`ANALYTICS_*`). A service whose settings are missing says so in its answer: `sendMail`, `sendAuthMail` and
`subscribe` answer `unconfigured`, the blog throws, `uploadAddress` answers nothing.

## Pictures

```tsx
<Picture
  src={key}
  alt="…"
  layout={[
    { width: "100vw", ratio: "16:9" },
    { media: "(min-width: 64rem)", width: "50vw", ratio: "4:3" },
  ]}
/>
```

One file per breakpoint, in AVIF and WebP, at 1x and 2x. The resizer rounds every size itself. A site serves its
uploads at `/images/<key>`, `/files/<key>.pdf` and `/videos/<key>/<side>.mp4` by rewriting them, in its proxy, to
`uploadAddress(url)`: pictures to `COSMOFRONT_IMAGES_URL`, files and videos to `COSMOFRONT_FILES_URL` under the same
path. Where Cosmofront answers these addresses itself, the proxy is never reached for them.

## Blog

Reads in one language per call. A page asks for everything it shows in one request, each read under a name it
chooses, and gets each answer under that name, typed by its kind (`null` for an entry the blog does not have); wrapped in React's `cache`, `generateMetadata` and the page share it:

```ts
const readArticlePage = cache((locale: string, slug: string) =>
  readBlog(locale, {
    article: { article: slug, comments: "newest", related: 3 },
    menu: { categories: true },
  }),
);
```

The kinds are `article`, `articles` (a listing, its options inside), `category`, `categories`, `author`, `authors`,
`archive` and `comments`. `readBlog` is the one way to read the blog, for a page that shows one thing too; beside it,
`listBlogSlugs(locale)` lists every entry a visitor can reach, for the sitemap, and `blogRss` writes the feed.
Every listing comes a page at a time, with `page`, `perPage`, `total` and `pages`: the articles 12 unless asked, the
categories, the authors and the archive's months 100 unless asked, at most 100 a page. Their options go inside their
own key (`{ categories: { page: 2 } }`), and `true` reads the first page.
An article carries its `authors` (entries of the blog, with a page) and its `contributors`, the people credited beside
them: `{ name, role }`, `role` null without one. A listing carries both with `include: ["authors"]`.
An article's text comes as blocks, one per element; the site writes the loop, so it can place its own content between
two of them:

```tsx
<Blog.Root>
  {article.blocks.map((block, index) => (
    <Fragment key={index}>
      <Blog.Block block={block} links={links} />
      {index === 2 && <Newsletter />}
    </Fragment>
  ))}
</Blog.Root>
```

`links(kind, slug)` gives the site's address of an entry a text links to (`article:slug`, `category:slug`,
`author:slug`). `Blog.Block` draws a block of any type and hands its `className` on; a site that renders one type its
own way writes a component of its own for it and leaves the others to `Blog.Block`. `Blog.Html` is the text's piece
alone: it renders the element with its own tag (`block.tag`), the `className` on the element itself. The pieces
bring their own layout (the columns and the gallery's grid, a picture at the width of its box, the embed's frame) as
plain CSS in the `base` layer, which React puts in the page once: a class or a rule of the site's wins over it, and the
site's style sheet needs no line for them.

## Comments

Readers' comments on the articles, kept by the platform and approved by the owner in the editor. The site decides who
its readers are; its server sends their comments, never the browser:

```ts
const sent = await postComment({ article: article.id, author: { name, id: user?.id }, text });
if (!sent.ok) return words.comments.failures[sent.reason];
if (sent.editKey !== undefined) keepInCookie(sent.comment.id, sent.editKey);
```

Comments are read only when asked: `comments: "newest"` on an article want adds the first page, and
`listComments(article, { page, perPage, order })` reads any page. Replies go three levels deep, as on YouTube: a page
holds `perPage` approved top comments (10 unless asked, at most 25), each with its first 3 replies, each of those with
its first 3, every level with `replyCount` and `moreReplies`; `listReplies(comment, { after, perPage })` reads the next
ones of any of them after the last one shown, as many at a time. An article holds at most 1,000 comments, replies
included: then its `open` turns false and a new one is refused as `closed`, as when the owner closes it, until the owner
deletes some. To answer a
comment, send its id as `parent`: an answer to the third level joins it, and every reply below the top comment's own
carries `replyTo: { id, name }`. `<Comments.Body comment={comment} />` shows a comment's cleaned HTML, such a reply
opening on `<span class="comment-mention">@name</span>`.
`updateComment` and `deleteComment` take the author's id or the comment's edit key; `deleteAuthorComments` removes a
reader's comments when they leave the site.

A comment's `text` is Markdown (bold, italic, inline code, quotes, lists, links), so the field a reader writes in is
the site's choice: a plain `<textarea>`, or any editor that gives Markdown. `words.comments.toolbar` names the buttons
of one that shows the formatting.

## Third-party content and consent

`Embed.Root` loads a frame on the visitor's click only: `Embed.Poster`, `Embed.Play`, `Embed.Notice` until then,
`Embed.Frame` after. `Consent.Gate` renders what it wraps once the visitor accepted its purpose (`audience`,
`marketing`, `media`); a `Consent.Root` with a `Consent.Banner` asks for it:

```tsx
<Consent.Root>
  <Consent.Gate purpose="media">{children}</Consent.Gate>
  <Consent.Banner aria-label={words.consent.manage}>
    <p>{words.consent.text}</p>
    <Consent.Choices>
      <label>
        <Consent.Toggle /> <Consent.Purpose labels={words.consent.purposes} />
      </label>
    </Consent.Choices>
    <Consent.Refuse>{words.consent.refuse}</Consent.Refuse>
    <Consent.Accept>{words.consent.accept}</Consent.Accept>
    <Consent.Customize>{words.consent.customize}</Consent.Customize>
    <Consent.Save>{words.consent.save}</Consent.Save>
  </Consent.Banner>
</Consent.Root>
```

Every part takes `className` and the attributes of its element; `asChild` puts them on the one element the site
gives. Only the first banner on a page shows. `Consent.Reopen` asks again, every purpose already chosen included.
The choice is kept six months.

## Kept pages

Cosmofront keeps a site's shared pages until the next publish. A page that shows the blog is also emptied
when one of the entries it shows changes, and kept only until the next scheduled article comes due. The blog's answers
say which entries they show and when that article is due, the package keeps both with each remembered answer (a "not
modified" answer included) and notes them in the page being rendered; the site's entry renders through
`collectPage`:

```ts
const response = await collectPage(request, () => handler.fetch(request, env, context));
```

A shared answer to a `GET` (`200`, `public` with an `s-maxage` above 0) is read whole, so the reads made while it
streams count, then answered with `x-cosmofront-entries` (the entries' ids) and its `s-maxage` lowered to the seconds
left before the next due article. A page that shows more entries than a kept page may name becomes private. Any other
answer streams as it came.

## Redirections

The old addresses of the site the platform keeps, each a line `{ from, to, status }` (301 or 302). An exact line
applies before the pages, in the site's proxy; a line whose start holds `*` (`/blog/*` → `/journal/:1`) applies only
where the site answered "not found", so it never hides a page:

```ts
const exact = await resolveRedirect(pathname); // in the proxy, before the pages
const caught = await resolveNotFoundRedirect(pathname); // after a 404 of the site's own
```

Each answers `{ from, to, status }` with `to` ready to send (`:1`, `:2` filled in), or nothing. The live site reads the
list its publication shipped inside the version and never asks the platform; the draft reads it from the platform with
its key, again each minute; a site with no key reads the empty list the package is installed with.

## Email

`sendMail` sends an email to the site's owner, from the site's server: contact forms, never marketing. Every outcome
is a code (`MailResult`) for the site to word in its own language. A send a visitor's form makes names the visitor
(`visitor`, the token `signVisitor` makes from the visitor's network address, which the template's `guardForm` gives): past the platform's cap per visitor it answers `visitor`.
One send goes to one address (`to`, the owner's account address when left out): to tell several people, call `sendMail`
once for each and read each result, so a send that failed is sent again alone.

`sendAuthMail` sends the emails a site's visitor accounts need, to the visitor, from the site's server: the site names a
`kind` (`AuthMailKind`) and gives what it carries (a `url` on the site's own addresses, a `code`, a `newEmail`); the
platform writes the subject and the body in the visitor's `language`, with the site's name, and the site cannot change a
word. It answers a code too (`AuthMailResult`), the draft never sends, and the same `visitor` token caps one visitor.

The emails the platform writes (`sendAuthMail`, `subscribe`'s confirmation, `sendMail` with `fields`) take an optional
`style` (`MailStyle`): one of four layouts (`template`), seven colours named like a site's tokens and written
`"#rrggbb"` (`colors`), the button's corner (`radius`), a system font (`font`) and the button's kind (`button`).
Values only: the words stay the platform's. A value it does not know is left out and a colour that cannot be read on
its ground gives way to one that can, so a style never keeps an email from leaving; none sends the neutral email.

## Newsletter

`subscribe` adds a reader to the newsletter list Cosmofront keeps for the site's owner, from the site's server:

```ts
const result = await subscribe({ email, language, label: "footer", page, visitor });
```

`label` is the name the form gives itself, `page` the address of the page it was on, `visitor` the token `guardForm`
gives. It answers a code (`SubscribeResult`): `{ ok: true, stored }`, where the reader has a confirmation email to
open and `stored` is false on the draft, which keeps nothing; or `{ ok: false, reason }`, `full`
when the site's list reached its ceiling. The answer is the same whether the address was in the list or not. Cosmofront
writes the confirmation email and answers the reader's confirmation and unsubscribe links itself; it sends no newsletter.

## Source, changes and licence

The source is on [GitHub](https://github.com/aasri1991/cosmofront/tree/main/packages/platform), where each version's
changes are listed in the [changelog](https://github.com/aasri1991/cosmofront/blob/main/packages/platform/CHANGELOG.md)
and questions and faults are taken as [issues](https://github.com/aasri1991/cosmofront/issues). MIT licence.
