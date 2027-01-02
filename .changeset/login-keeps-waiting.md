---
"cosmofront": patch
---

`login` keeps waiting through a check that gets no answer.

- A check of the approval that fails (the connection drops, the request times out, the platform answers a 5xx) is made
  again instead of ending the sign-in: each wait is twice the last, 15 seconds at most, and the command says once that
  it is still waiting.
- After five such checks in a row, about a minute, the command ends with the reason, as before.
- When the answer that carried the token is the one lost, the next check receives a token: the platform replaces the
  one nobody received.
