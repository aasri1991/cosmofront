import { ConsentAccept } from "./consent-accept/consent-accept.tsx";
import { ConsentBanner } from "./consent-banner/consent-banner.tsx";
import { ConsentChoices } from "./consent-choices/consent-choices.tsx";
import { ConsentCustomize } from "./consent-customize/consent-customize.tsx";
import { ConsentGate } from "./consent-gate/consent-gate.tsx";
import { ConsentPurpose } from "./consent-purpose/consent-purpose.tsx";
import { ConsentRefuse } from "./consent-refuse/consent-refuse.tsx";
import { ConsentReopen } from "./consent-reopen/consent-reopen.tsx";
import { ConsentRoot } from "./consent-root/consent-root.tsx";
import { ConsentSave } from "./consent-save/consent-save.tsx";
import { ConsentToggle } from "./consent-toggle/consent-toggle.tsx";

// Built here, outside the client module: a server component cannot dot into a client module's export.
export const Consent = {
  Root: ConsentRoot,
  Banner: ConsentBanner,
  Accept: ConsentAccept,
  Refuse: ConsentRefuse,
  Customize: ConsentCustomize,
  Choices: ConsentChoices,
  Purpose: ConsentPurpose,
  Toggle: ConsentToggle,
  Save: ConsentSave,
  Reopen: ConsentReopen,
  Gate: ConsentGate,
};
