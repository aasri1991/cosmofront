import { FIRST_FRAMEWORK } from "../frameworks/frameworks.constants.ts";
import { TYPED } from "../settings/settings.ts";

export const CREATE_EXAMPLE = `${TYPED} create "My site" --framework ${FIRST_FRAMEWORK.id}`;
