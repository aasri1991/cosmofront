import { FIRST_FRAMEWORK } from "../frameworks/frameworks.constants.ts";
import { COMMAND } from "../settings/settings.constants.ts";

export const CREATE_EXAMPLE = `npx ${COMMAND} create "My site" --framework ${FIRST_FRAMEWORK.id}`;
