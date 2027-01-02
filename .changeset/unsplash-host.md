---
"@cosmofront/platform": patch
---

An Unsplash photograph is known by its host, any host under `unsplash.com`, however its address is written.

- An address with capitals or with its port (`https://Images.Unsplash.com:443/…`) was not recognised: the draft page
  failed with an error, and the live page showed the photograph unsized.
- `plus.unsplash.com` is recognised too. The bare `unsplash.com` is not: its addresses are web pages, not photographs.
