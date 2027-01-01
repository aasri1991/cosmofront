# @cosmofront/platform

## 0.1.2

### Patch Changes

- 08d0d85: Four fixes.
  
  - A page built from a remembered blog answer, because the platform did not answer, is kept one minute and no longer
    as long as its route says: an article changed at that moment showed its old content until its next change.
  - In a browser that refuses storage, an answer to the consent banner holds for the page: the banner closes and what
    was accepted loads. The banner stayed open and ignored the answer. The next page asks again.
  - A site's address put in an article's link by `linkBlogEntries` is escaped, and a `$` in it is left as it is.
  - `analyticsScript()` of `/server` gives the attributes of the audience measurement's script, for a framework that
    renders its components in the browser too: `Analytics` read the site's settings as it rendered and stopped the page
    there. `Analytics` itself is unchanged where components render on the server alone.

## 0.1.1

### Patch Changes

- 773828f: The README links the source, the changelog and the issues, and names the licence.
