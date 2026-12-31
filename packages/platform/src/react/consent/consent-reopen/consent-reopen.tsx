"use client";

import { reopenConsent } from "../../../consent/store.ts";
import { PartButton } from "../../part-button/part-button.tsx";
import type { PartProps } from "../consent.types.ts";

// Asks again, every purpose already chosen on included: the visitor takes a choice back as easily as they gave it.
// A Consent.Root with its banner must be on the same page.
export const ConsentReopen = (props: PartProps<"button">) => <PartButton {...props} onPress={reopenConsent} />;
