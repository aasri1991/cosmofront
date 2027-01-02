---
"@cosmofront/platform": minor
---

`sendMail` sends to one address.

- `to` is one address, or left out for the site's owner; it no longer takes a list, and the platform refuses one
  (`invalid`). A list was sent whole: when the platform could not deliver to one of its addresses the answer was
  `failed`, and sending again reached the others twice.
- To tell several people, call `sendMail` once for each address and read each result.
