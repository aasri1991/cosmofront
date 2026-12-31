import { PartButton } from "../../part-button/part-button.tsx";
import { useConsent, type ConsentState } from "../consent.context.ts";
import type { PartProps } from "../consent.types.ts";

export function ConsentAnswerButton({
  piece,
  onAnswer,
  ...props
}: PartProps<"button"> & { piece: string; onAnswer: (state: ConsentState) => void }) {
  const state = useConsent(piece);
  return <PartButton {...props} onPress={() => onAnswer(state)} />;
}
